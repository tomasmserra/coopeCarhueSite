import type { GrainQuote } from '../types';

interface GranosArResponse {
  meta?: {
    fuente?: string;
    generado_en?: string;
  };
  data?: {
    fecha?: string;
    tipo_cambio_bna_divisas?: number;
    granos?: {
      soja?: { ars_tn?: number; usd_tn?: number; variacion_pct_vs_rueda_anterior?: number };
      maiz?: { ars_tn?: number; usd_tn?: number; variacion_pct_vs_rueda_anterior?: number };
      trigo?: { ars_tn?: number; usd_tn?: number; variacion_pct_vs_rueda_anterior?: number };
      sorgo?: { ars_tn?: number; usd_tn?: number; variacion_pct_vs_rueda_anterior?: number };
      girasol?: { ars_tn?: number; usd_tn?: number; variacion_pct_vs_rueda_anterior?: number };
    };
    fuente_precios?: string;
  };
}

/**
 * Conector para la API abierta de Granos.ar (Consiagro / BCR Rosario)
 * https://granosar.lfcaucino.workers.dev/api/v1/pizarra
 */
export async function fetchGranosArQuotes(): Promise<GrainQuote[]> {
  const url = 'https://granosar.lfcaucino.workers.dev/api/v1/pizarra';
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'CooperativaCarhue-PizarraSync/1.0',
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`Granos.ar respondió con código HTTP ${res.status}`);
    }

    const payload: GranosArResponse = await res.json();
    const data = payload?.data;
    if (!data || !data.granos) {
      throw new Error('Estructura de respuesta inválida desde Granos.ar');
    }

    const quotes: GrainQuote[] = [];
    const date = data.fecha ? new Date(`${data.fecha}T18:00:00-03:00`) : new Date();
    const sourceLabel = 'BCR Rosario';
    const sourceUrl = 'https://www.bcr.com.ar';

    // 1. Soja Rosario
    if (data.granos.soja?.ars_tn) {
      quotes.push({
        crop: 'Soja',
        destination: 'Rosario',
        pizarraPrice: Math.round(data.granos.soja.ars_tn),
        currency: 'ARS',
        condition: 'Disponible',
        variation: Number((data.granos.soja.variacion_pct_vs_rueda_anterior ?? 0).toFixed(1)),
        source: sourceLabel,
        sourceUrl,
        date,
      });
    }

    // 2. Maíz Rosario
    if (data.granos.maiz?.ars_tn) {
      quotes.push({
        crop: 'Maíz',
        destination: 'Rosario',
        pizarraPrice: Math.round(data.granos.maiz.ars_tn),
        currency: 'ARS',
        condition: 'Disponible',
        variation: Number((data.granos.maiz.variacion_pct_vs_rueda_anterior ?? 0).toFixed(1)),
        source: sourceLabel,
        sourceUrl,
        date,
      });
    }

    // 3. Trigo Rosario
    if (data.granos.trigo?.ars_tn) {
      quotes.push({
        crop: 'Trigo Pan',
        destination: 'Rosario',
        pizarraPrice: Math.round(data.granos.trigo.ars_tn),
        currency: 'ARS',
        condition: 'Disponible',
        variation: Number((data.granos.trigo.variacion_pct_vs_rueda_anterior ?? 0).toFixed(1)),
        source: sourceLabel,
        sourceUrl,
        date,
      });
    }

    // 4. Girasol Rosario
    if (data.granos.girasol?.ars_tn) {
      quotes.push({
        crop: 'Girasol',
        destination: 'Rosario',
        pizarraPrice: Math.round(data.granos.girasol.ars_tn),
        currency: 'ARS',
        condition: 'Disponible',
        variation: Number((data.granos.girasol.variacion_pct_vs_rueda_anterior ?? 0).toFixed(1)),
        source: sourceLabel,
        sourceUrl,
        date,
      });
    }

    // 5. Sorgo Rosario
    if (data.granos.sorgo?.ars_tn) {
      quotes.push({
        crop: 'Sorgo',
        destination: 'Rosario',
        pizarraPrice: Math.round(data.granos.sorgo.ars_tn),
        currency: 'ARS',
        condition: 'Disponible',
        variation: Number((data.granos.sorgo.variacion_pct_vs_rueda_anterior ?? 0).toFixed(1)),
        source: sourceLabel,
        sourceUrl,
        date,
      });
    }

    return quotes;
  } catch (err: any) {
    clearTimeout(timeoutId);
    console.warn('[Sync Granos.ar] Error al consultar fuente BCR / Granos.ar:', err.message);
    throw err;
  }
}
