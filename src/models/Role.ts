import { PostgresModel } from '@/lib/pg-model';

export interface IRole {
  id?: string;
  _id?: string;
  name: string;
  label: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const Role = new PostgresModel<IRole>({
  tableName: 'roles',
  jsonColumns: ['permissions'],
});

export default Role;
