import { PostgresModel } from '@/lib/pg-model';

export interface ICereal {
  id?: string;
  _id?: string;
  crop: string;
  pizarraPrice: number;
  currency: 'ARS' | 'USD';
  destination: string;
  condition: 'Disponible' | 'Futuro';
  futureMonth?: string;
  variation: number;
  date?: Date;
  active?: boolean;
  source?: string;
  sourceUrl?: string;
  lastSyncAt?: Date;
  isAutomated?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const Cereal = new PostgresModel<ICereal>({
  tableName: 'cereales',
});

export default Cereal;
