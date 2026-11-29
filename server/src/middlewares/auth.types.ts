import type { DecodedIdToken } from 'firebase-admin/auth';
import type { Request } from 'express';

export enum Role {
    admin,
    staff,
    user,
}

export interface AuthRequest extends Request {
    user?: DecodedIdToken & 
    { role?: Role };
};
