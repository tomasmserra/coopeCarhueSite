import { PostgresModel } from '@/lib/pg-model';

export interface INoticiaAttachment {
  title: string;
  fileUrl: string;
}

export interface INoticia {
  id?: string;
  _id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: 'Institucional' | 'Cereales' | 'Hacienda' | 'Comunidad' | 'Avisos y Servicios';
  coverImageUrl?: string;
  attachments?: INoticiaAttachment[];
  featured?: boolean;
  publishedAt?: Date;
  active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const Noticia = new PostgresModel<INoticia>({
  tableName: 'noticias',
  jsonColumns: ['attachments'],
});

export default Noticia;
