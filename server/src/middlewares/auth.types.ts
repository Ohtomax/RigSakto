import type { DecodedIdToken } from 'firebase-admin/auth';
import type { Request } from 'express';

export enum Role {
    USERS,
    ADMIN,
    STAFF
}

export interface AuthRequest extends Request {
    user?: DecodedIdToken & 
    { role?: Role };
};
