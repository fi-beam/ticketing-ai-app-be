import { UserRole } from '../../../common/decorators/roles.decorator';

export interface IUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserResponse extends Omit<IUser, 'password'> {}

export interface IUserWithoutPassword extends Omit<IUser, 'password'> {}
