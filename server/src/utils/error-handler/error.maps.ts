import type { Response } from 'express';
import { Prisma } from '@/generated/prisma/client.js';
import { ServiceError} from '@/utils/error-handler/serviceError.js';
import { FirebaseAuthError } from 'firebase-admin/auth';

export const AUTH_ERROR_MAP: Record<string, {status: number}> = {
    
}



