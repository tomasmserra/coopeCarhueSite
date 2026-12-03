import type { APIRoute } from 'astro';
import { verifyAuth } from '@/lib/auth';
import { getPizarraConfig } from '@/lib/cereales/sync-service';
import { OFFICIAL_SOURCES } from '@/lib/cereales/types';
import PizarraConfig from '@/models/PizarraConfig';

export const GET: APIRoute = async () => {
  try {
    const config = await getPizarraConfig();
    return new Response(
      JSON.stringify({
        config: { ...config, cronSecret: undefined },
        availableSources: OFFICIAL_SOURCES,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  const user = await verifyAuth(request);
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    if (body.syncEnabled || body.autoPublish) return new Response(JSON.stringify({ error: 'La sincronización automática no está disponible hasta validar una fuente real.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    const {
      syncEnabled,
      syncIntervalHours,
      autoPublish,
      selectedSources,
      defaultDestination,
    } = body;

    const updated = await PizarraConfig.findByIdAndUpdate(
      'pizarra_settings',
      {
        syncEnabled: Boolean(syncEnabled),
        syncIntervalHours: Number(syncIntervalHours) || 6,
        autoPublish: Boolean(autoPublish),
        selectedSources: Array.isArray(selectedSources) ? selectedSources : ['CAC Bahía Blanca', 'BCR Rosario'],
        defaultDestination: defaultDestination || 'Bahía Blanca',
        updatedAt: new Date(),
      },
      { new: true }
    );

    return new Response(JSON.stringify({ success: true, config: updated }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
