import { executePizarraSync, getPizarraConfig } from './sync-service';

let syncInProgress = false;

function parseTimeToMinutes(hhmm: string | undefined, fallbackMin: number): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm || '');
  return match ? Number(match[1]) * 60 + Number(match[2]) : fallbackMin;
}

function isWithinArgentinaWindow(nowMs: number, startStr?: string, endStr?: string): boolean {
  const arOffsetMs = -3 * 3600_000;
  const arNow = new Date(nowMs + arOffsetMs);
  const nowMinutes = arNow.getUTCHours() * 60 + arNow.getUTCMinutes();
  const startMin = parseTimeToMinutes(startStr, 9 * 60);
  const endMin = parseTimeToMinutes(endStr, 19 * 60);

  if (startMin <= endMin) {
    return nowMinutes >= startMin && nowMinutes <= endMin;
  }
  return nowMinutes >= startMin || nowMinutes <= endMin;
}

/**
 * Calcula el último instante programado diario (en ms UTC) <= nowMs según el horario
 * en Argentina (UTC-3).
 */
function getLastDailySlotMs(nowMs: number, scheduleTime: string): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(scheduleTime || '18:30');
  const targetHour = match ? Number(match[1]) : 18;
  const targetMin = match ? Number(match[2]) : 30;

  const arOffsetMs = -3 * 3600_000;
  const arNow = new Date(nowMs + arOffsetMs);
  const arTodaySlotMs =
    Date.UTC(arNow.getUTCFullYear(), arNow.getUTCMonth(), arNow.getUTCDate(), targetHour, targetMin, 0, 0) - arOffsetMs;

  return nowMs >= arTodaySlotMs ? arTodaySlotMs : arTodaySlotMs - 86400_000;
}

/**
 * Verifica si corresponde ejecutar la sincronización automática de Bahía Blanca:
 * - Modo 'daily': una vez al día a partir del horario configurado (Argentina).
 * - Modo 'interval': cada X minutos desde la última ejecución (siempre o dentro de la franja horaria).
 */
export async function triggerBackgroundSyncIfDue(): Promise<void> {
  if (syncInProgress) return;

  const config = await getPizarraConfig();
  if (!config.syncEnabled) return;

  const nowMs = Date.now();
  const lastSyncMs = config.lastSyncAt ? new Date(config.lastSyncAt).getTime() : 0;

  if (config.syncMode === 'daily') {
    const lastSlotMs = getLastDailySlotMs(nowMs, config.syncScheduleTime || '18:30');
    if (Number.isFinite(lastSyncMs) && lastSyncMs >= lastSlotMs) return;
  } else {
    if (config.syncWindowEnabled && !isWithinArgentinaWindow(nowMs, config.syncWindowStart, config.syncWindowEnd)) {
      return;
    }
    const intervalMinutes = Math.max(1, Number(config.syncIntervalMinutes) || (Number(config.syncIntervalHours) || 1) * 60);
    const intervalMs = intervalMinutes * 60_000;
    if (Number.isFinite(lastSyncMs) && nowMs - lastSyncMs < intervalMs) return;
  }

  syncInProgress = true;
  try {
    await executePizarraSync('cron');
  } finally {
    syncInProgress = false;
  }
}
