import { PostgresModel } from '@/lib/pg-model';

export interface IPizarraConfig {
  id?: string;
  _id?: string;
  syncEnabled: boolean;
  syncIntervalHours: number;
  autoPublish: boolean;
  selectedSources: string[];
  defaultDestination: string;
  lastSyncAt?: Date | null;
  lastSyncStatus: 'idle' | 'success' | 'warning' | 'error';
  lastSyncMessage?: string | null;
  stagedQuotes?: any[];
  cronSecret?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export const PizarraConfig = new PostgresModel<IPizarraConfig>({
  tableName: 'pizarra_config',
  jsonColumns: ['selectedSources', 'stagedQuotes'],
});

export default PizarraConfig;
