import { Request } from 'express';
import { User } from '../../database/entity/user.entity';

export interface UserRequest extends Request {
  user?: User;
}

export * from './api-response.interface';
export * from './response';
