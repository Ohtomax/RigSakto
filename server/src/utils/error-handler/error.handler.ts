import type { Response } from 'express';
import { Prisma } from '@/generated/prisma/client.js';
import { ServiceError} from '@/utils/error-handler/serviceError.js';
import { FirebaseAuthError } from 'firebase-admin/auth';


export const errorHandler = 
(
    tag: string,
    error: unknown,
    res: Response,
    errorMap: Record<string, {status: number}>
): void => {
        if(error instanceof ServiceError){
            const mapped = Object.hasOwn(errorMap, error.code) 
            ? errorMap[error.code]
            : undefined

            if(mapped){
                res.status(mapped.status).json({ message: error.message});
                return;
            }
        }

        if(error instanceof FirebaseAuthError){
            switch(error.code){
                case 'auth/user-not-found':
                    res.status(404).json({ message: 'User not found'});
                    return;
                case 'auth/email-already-exists':
                    res.status(409).json({ message: 'Email already exist'});
                    return;
                case 'auth/phone-number-already-exists':
                    res.status(409).json({ message: 'Phone already exist'});
                    return;
                case 'auth/invalid-email':
                    res.status(400).json({ message: 'Invalid Email address'});
                    return;
                case 'auth/invalid-phone-number':
                    res.status(400).json({ message: 'Invalid Phone number'});
                    return;
                case 'auth/invalid-password':
                    res.status(400).json({ message: 'Incorrect password'});
                    return;
            }
        }

        if(error instanceof Prisma.PrismaClientKnownRequestError){
            switch(error.code){
                case 'P2002':
                    res.status(409).json({ message: 'Record already exist'});
                    return;
                case 'P2003':
                    res.status(409).json({ message: 'Reference source does not exist'});
                    return;
                case 'P2025':
                    res.status(404).json({ message: 'Record does not found'});
                    return;
            }
        }

        if(process.env.NODE_ENV !== 'production'){
            console.error(`[${tag}]`, error);
        }else{
            console.error(`[${tag}]`, 'Internal Server error');
        }
        res.status(500).json({message: 'Internal server error'});
    }