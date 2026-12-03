import { PostgresModel } from '@/lib/pg-model';

export interface IInsumo {
  id?: string;
  _id?: string;
  title: string;
  category: 'Semillas' | 'Fertilizantes' | 'Fitosanitarios' | 'Nutrición Animal' | 'Combustibles y Lubricantes';
  brand?: string;
  description?: string;
  technicalSheetUrl?: string;
  promotionText?: string;
  featured?: boolean;
  contactPerson?: string;
  active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const Insumo = new PostgresModel<IInsumo>({
  tableName: 'insumos',
});

export default Insumo;
