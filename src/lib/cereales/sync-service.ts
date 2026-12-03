import connectDB from '@/lib/db';
import PizarraConfig, { type IPizarraConfig } from '@/models/PizarraConfig';
import type { GrainQuote, SyncResult } from './types';

// Sin fuente externa verificada no se generan cotizaciones ni se atribuyen a cámaras.
export async function fetchConsolidatedQuotes(_sources: string[] = []): Promise<{quotes: GrainQuote[]; sourcesUsed: string[]; errors: string[]}> {
  return { quotes: [], sourcesUsed: [], errors: ['No hay ninguna fuente automática verificada.'] };
}
export async function getPizarraConfig(): Promise<IPizarraConfig> {
  await connectDB();
  let config = await PizarraConfig.findOne({ id: 'pizarra_settings' }).lean();
  if (!config) config = await PizarraConfig.create({ id: 'pizarra_settings', syncEnabled: false, syncIntervalHours: 6, autoPublish: false, selectedSources: [], defaultDestination: 'Bahía Blanca', lastSyncStatus: 'idle', lastSyncMessage: 'Carga manual', stagedQuotes: [] });
  return config;
}
export async function executePizarraSync(_trigger: 'manual' | 'cron' | 'on_demand' = 'manual'): Promise<SyncResult> {
  return { success: false, mode: 'staged', syncedCount: 0, updatedCount: 0, createdCount: 0, sourcesUsed: [], errors: ['No hay ninguna fuente automática verificada.'], message: 'Sincronización deshabilitada. Cargá valores manualmente.', timestamp: new Date() };
}
export async function applyStagedQuotes(): Promise<{ appliedCount: number }> {
  throw new Error('La publicación automática está deshabilitada.');
}
