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
    await getPizarraConfig();
    const body = await request.json();
    const {
      syncEnabled,
      syncMode,
      syncIntervalMinutes,
      syncScheduleTime,
      syncWindowEnabled,
      syncWindowStart,
      syncWindowEnd,
      selectedSources,
    } = body;

    const validSourceIds = new Set(OFFICIAL_SOURCES.map((s) => s.id));
    const filteredSources = Array.isArray(selectedSources)
      ? selectedSources.filter((s) => typeof s === 'string' && validSourceIds.has(s))
      : [];
    const finalSources = filteredSources.length > 0 ? filteredSources : ['CAC Bahía Blanca'];

    const mode = syncMode === 'daily' ? 'daily' : 'interval';
    const intervalMinutes = Math.min(1440, Math.max(1, Number(syncIntervalMinutes) || 60));
    const intervalHours = Math.max(1, Math.round(intervalMinutes / 60));
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    const scheduleTime = typeof syncScheduleTime === 'string' && timeRegex.test(syncScheduleTime) ? syncScheduleTime : '18:30';
    const windowStart = typeof syncWindowStart === 'string' && timeRegex.test(syncWindowStart) ? syncWindowStart : '09:00';
    const windowEnd = typeof syncWindowEnd === 'string' && timeRegex.test(syncWindowEnd) ? syncWindowEnd : '19:00';

    const updated = await PizarraConfig.findByIdAndUpdate(
      'pizarra_settings',
      {
        syncEnabled: Boolean(syncEnabled),
        syncMode: mode,
        syncIntervalMinutes: intervalMinutes,
        syncIntervalHours: intervalHours,
        syncScheduleTime: scheduleTime,
        syncWindowEnabled: Boolean(syncWindowEnabled),
        syncWindowStart: windowStart,
        syncWindowEnd: windowEnd,
        autoPublish: true,
        selectedSources: finalSources,
        defaultDestination: 'Bahía Blanca',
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
