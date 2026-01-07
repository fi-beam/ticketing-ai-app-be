import { UserRole } from '../../../common/decorators/roles.decorator';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}
