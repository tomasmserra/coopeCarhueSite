import { PostgresModel } from '@/lib/pg-model';

export interface IRemateResult {
  category: string;
  heads: number;
  avgPrice: number;
  maxPrice?: number;
  minPrice?: number;
}

export interface IRemate {
  id?: string;
  _id?: string;
  title: string;
  date: Date;
  time: string;
  location: string;
  auctioneer: string;
  category: 'Invernada y Cría' | 'Gordo' | 'Reproductores' | 'Especial';
  headsEstimated: number;
  flyerUrl?: string;
  catalogPdfUrl?: string;
  status: 'proximo' | 'en_curso' | 'finalizado' | 'suspendido';
  results?: IRemateResult[];
  observations?: string;
  active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const Remate = new PostgresModel<IRemate>({
  tableName: 'remates',
  jsonColumns: ['results'],
});

export default Remate;
