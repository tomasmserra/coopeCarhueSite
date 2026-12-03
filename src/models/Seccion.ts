import { PostgresModel } from '@/lib/pg-model';

export interface ISeccion {
  id?: string;
  _id?: string;
  slug: string;
  name: string;
  category: 'Producción Agropecuaria' | 'Comercio & Servicios';
  schedule: string;
  phone?: string;
  internal?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  contactPerson?: string;
  promotions?: string[];
  bannerUrl?: string;
  urgentNotice?: string;
  urgentNoticeActive?: boolean;
  services?: string[];
  active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const Seccion = new PostgresModel<ISeccion>({
  tableName: 'secciones',
  jsonColumns: ['promotions', 'services'],
});

export default Seccion;
