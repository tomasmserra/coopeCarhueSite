import { PostgresModel } from '@/lib/pg-model';

export interface IUser {
  id?: string;
  _id?: string;
  username: string;
  email: string;
  passwordHash: string;
  name: string;
  role: string;
  active?: boolean;
  lastLoginAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export const User = new PostgresModel<IUser>({
  tableName: 'users',
});

export default User;
