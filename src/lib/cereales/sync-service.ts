import { randomUUID } from 'node:crypto';
import connectDB, { query } from '@/lib/db';
import PizarraConfig, { type IPizarraConfig } from '@/models/PizarraConfig';
import { fetchBcpByPort, BCP_SOURCE, BCP_URL, type BcpPrice } from './bahia-fuente';
import { fetchRosario, ROSARIO_SOURCE, ROSARIO_URL } from './rosario-fuente';
import type { SyncResult } from './types';

export const QUEQUEN_DARSENA_SOURCE = 'BCP Quequén & Dársena - Pizarra';
export const ALL_MANAGED_SOURCES = [BCP_SOURCE, ROSARIO_SOURCE, QUEQUEN_DARSENA_SOURCE] as const;

let schemaEnsured = false;

async function ensurePizarraConfigSchema(): Promise<void> {
  if (schemaEnsured) return;
  await query('ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncScheduleTime" VARCHAR(5) NOT NULL DEFAULT \'18:30\'');
  await query('ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncIntervalMinutes" INTEGER NOT NULL DEFAULT 60');
  await query('ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncMode" VARCHAR(20) NOT NULL DEFAULT \'interval\'');
  await query('ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncWindowEnabled" BOOLEAN NOT NULL DEFAULT FALSE');
  await query('ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncWindowStart" VARCHAR(5) NOT NULL DEFAULT \'09:00\'');
  await query('ALTER TABLE pizarra_config ADD COLUMN IF NOT EXISTS "syncWindowEnd" VARCHAR(5) NOT NULL DEFAULT \'19:00\'');
  schemaEnsured = true;
}

export async function getPizarraConfig(): Promise<IPizarraConfig> {
  await connectDB();
  await ensurePizarraConfigSchema();
  let config = await PizarraConfig.findOne({ id: 'pizarra_settings' }).lean();
  if (!config) {
    config = await PizarraConfig.create({
      id: 'pizarra_settings',
      syncEnabled: false,
      syncMode: 'interval',
      syncIntervalHours: 1,
      syncIntervalMinutes: 60,
      syncScheduleTime: '18:30',
      syncWindowEnabled: false,
      syncWindowStart: '09:00',
      syncWindowEnd: '19:00',
      autoPublish: true,
      selectedSources: ['CAC Bahía Blanca'],
      defaultDestination: 'Bahía Blanca',
      lastSyncStatus: 'idle',
      lastSyncMessage: 'Carga manual',
      stagedQuotes: [],
    });
  }
  return config;
}

interface SourceBatch {
  sourceName: string;
  sourceUrl: string;
  destination: string;
  dateIso: string;
  prices: BcpPrice[];
  saveBahiaProposal?: boolean;
}

async function publishSourceBatches(batches: SourceBatch[], inactiveSources: string[], createdBy: string): Promise<number> {
  const pool = await connectDB();
  const client = await pool.connect();
  let createdCount = 0;

  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('pizarra_bahia_publicacion'))");

    const sourcesToClear = Array.from(new Set([...batches.map((b) => b.sourceName), ...inactiveSources]));
    for (const src of sourcesToClear) {
      await client.query('UPDATE cereales SET active = false, "updatedAt" = now() WHERE source = $1 AND active = true', [src]);
    }

    for (const batch of batches) {
      const sourceDate = new Date(`${batch.dateIso}T12:00:00-03:00`);
      for (const item of batch.prices) {
        if (item.price === null) continue;
        await client.query(
          'INSERT INTO cereales (id, crop, "pizarraPrice", currency, destination, condition, variation, date, active, source, "sourceUrl", "lastSyncAt", "isAutomated", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,0,$7,true,$8,$9,now(),false,now(),now())',
          [randomUUID(), item.crop, item.price, item.currency, batch.destination, 'Disponible', sourceDate, batch.sourceName, batch.sourceUrl],
        );
        createdCount++;
      }

      if (batch.saveBahiaProposal) {
        await client.query(
          'INSERT INTO pizarra_bahia_propuestas (source_date, prices, created_by, published_at) VALUES ($1::date, $2::jsonb, $3, now())',
          [batch.dateIso, JSON.stringify(batch.prices), createdBy],
        );
      }
    }

    await client.query('COMMIT');
    return createdCount;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function executePizarraSync(trigger: 'manual' | 'cron' | 'on_demand' = 'manual'): Promise<SyncResult> {
  const config = await getPizarraConfig();
  const now = new Date();
  const selected = Array.isArray(config.selectedSources) && config.selectedSources.length > 0
    ? config.selectedSources
    : ['CAC Bahía Blanca'];

  const batches: SourceBatch[] = [];
  const errors: string[] = [];
  const sourcesUsed: string[] = [];
  const inactiveSources: string[] = [];

  if (selected.includes('CAC Bahía Blanca')) {
    try {
      const snap = await fetchBcpByPort(1, now);
      batches.push({
        sourceName: BCP_SOURCE,
        sourceUrl: BCP_URL,
        destination: 'Bahía Blanca',
        dateIso: snap.date,
        prices: snap.prices,
        saveBahiaProposal: true,
      });
      sourcesUsed.push('Bahía Blanca');
    } catch (e) {
      errors.push(`Bahía Blanca: ${e instanceof Error ? e.message : 'Error al consultar'}`);
    }
  } else {
    inactiveSources.push(BCP_SOURCE);
  }

  if (selected.includes('BCR Rosario')) {
    try {
      const snap = await fetchRosario();
      batches.push({
        sourceName: ROSARIO_SOURCE,
        sourceUrl: ROSARIO_URL,
        destination: 'Rosario',
        dateIso: snap.date,
        prices: snap.prices,
      });
      sourcesUsed.push('Rosario');
    } catch (e) {
      errors.push(`Rosario: ${e instanceof Error ? e.message : 'Error al consultar'}`);
    }
  } else {
    inactiveSources.push(ROSARIO_SOURCE);
  }

  if (selected.includes('Quequén / Dársena')) {
    try {
      const [quequenSnap, darsenaSnap] = await Promise.all([
        fetchBcpByPort(4, now),
        fetchBcpByPort(3, now),
      ]);
      batches.push(
        {
          sourceName: QUEQUEN_DARSENA_SOURCE,
          sourceUrl: BCP_URL,
          destination: 'Quequén / Necochea',
          dateIso: quequenSnap.date,
          prices: quequenSnap.prices,
        },
        {
          sourceName: QUEQUEN_DARSENA_SOURCE,
          sourceUrl: BCP_URL,
          destination: 'Dársena / Buenos Aires',
          dateIso: darsenaSnap.date,
          prices: darsenaSnap.prices,
        },
      );
      sourcesUsed.push('Quequén / Dársena');
    } catch (e) {
      errors.push(`Quequén / Dársena: ${e instanceof Error ? e.message : 'Error al consultar'}`);
    }
  } else {
    inactiveSources.push(QUEQUEN_DARSENA_SOURCE);
  }

  if (batches.length === 0) {
    const errMsg = errors.join(' | ') || 'No se pudo obtener datos de ninguna fuente seleccionada.';
    await PizarraConfig.findByIdAndUpdate('pizarra_settings', {
      lastSyncAt: now,
      lastSyncStatus: 'error',
      lastSyncMessage: errMsg,
      updatedAt: now,
    }).catch(() => {});

    return {
      success: false,
      mode: 'auto_published',
      syncedCount: 0,
      updatedCount: 0,
      createdCount: 0,
      sourcesUsed: [],
      errors,
      message: errMsg,
      timestamp: now,
    };
  }

  try {
    const createdCount = await publishSourceBatches(batches, inactiveSources, `sync:${trigger}`);
    const status = errors.length > 0 ? 'warning' : 'success';
    const dates = batches.map(b => b.destination + ' ' + b.dateIso.split('-').reverse().join('/')).join(' · ');
    const msg = `${createdCount} cotizaciones publicadas. Fechas de pizarra: ${dates}.${errors.length > 0 ? ` Avisos: ${errors.join('; ')}` : ''}`;

    await PizarraConfig.findByIdAndUpdate('pizarra_settings', {
      lastSyncAt: now,
      lastSyncStatus: status,
      lastSyncMessage: msg,
      stagedQuotes: [],
      updatedAt: now,
    });

    return {
      success: true,
      mode: 'auto_published',
      syncedCount: createdCount,
      updatedCount: 0,
      createdCount,
      sourcesUsed,
      errors,
      message: msg,
      timestamp: now,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Error al publicar cotizaciones en base de datos.';
    await PizarraConfig.findByIdAndUpdate('pizarra_settings', {
      lastSyncAt: now,
      lastSyncStatus: 'error',
      lastSyncMessage: errMsg,
      updatedAt: now,
    }).catch(() => {});

    return {
      success: false,
      mode: 'auto_published',
      syncedCount: 0,
      updatedCount: 0,
      createdCount: 0,
      sourcesUsed: [],
      errors: [errMsg],
      message: errMsg,
      timestamp: now,
    };
  }
}

export async function applyStagedQuotes(): Promise<{ appliedCount: number }> {
  await connectDB();
  const latestRes = await query<{ id: string; source_date: string; prices: BcpPrice[]; published_at: Date | null }>(
    'SELECT id, source_date::text AS source_date, prices, published_at FROM pizarra_bahia_propuestas ORDER BY created_at DESC, id DESC LIMIT 1',
  );
  const proposal = latestRes.rows[0];
  if (!proposal || proposal.published_at) {
    throw new Error('No hay ninguna propuesta pendiente para aplicar.');
  }

  const createdCount = await publishSourceBatches(
    [{
      sourceName: BCP_SOURCE,
      sourceUrl: BCP_URL,
      destination: 'Bahía Blanca',
      dateIso: proposal.source_date,
      prices: proposal.prices,
    }],
    [],
    'admin:staged',
  );
  await query('UPDATE pizarra_bahia_propuestas SET published_at = now() WHERE id = $1', [proposal.id]);
  await PizarraConfig.findByIdAndUpdate('pizarra_settings', {
    stagedQuotes: [],
    lastSyncStatus: 'success',
    lastSyncMessage: `Propuesta de Bahía Blanca (${proposal.source_date}) publicada (${createdCount} cotizaciones).`,
    updatedAt: new Date(),
  });

  return { appliedCount: createdCount };
}
