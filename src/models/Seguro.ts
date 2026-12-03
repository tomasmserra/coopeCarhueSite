import { PostgresModel } from '@/lib/pg-model';

export interface ISeguro {
  id?: string;
  _id?: string;
  title: string;
  branch: 'Granizo' | 'Multirriesgo' | 'Automotor' | 'Vida y Retiro' | 'ART' | 'Integral de Comercio';
  provider?: string;
  description: string;
  benefits?: string[];
  contactAdvisor?: string;
  active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const Seguro = new PostgresModel<ISeguro>({
  tableName: 'seguros',
  jsonColumns: ['benefits'],
});

export default Seguro;
