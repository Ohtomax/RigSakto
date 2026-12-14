import { errorHandler } from '@/utils/error-handler/error.handler.js';
import type { Response, Request } from 'express';
import { AuthRequest } from '@/middlewares/auth.types.js';
import { AUTH_ERROR_MAP } from '@/utils/error-handler/error.maps.js';
import * as AuthService from '@/services/auth.services.js';
import { Auth } from 'firebase-admin/auth';

export const RegisterUser = async (req: Request, res: Response) => {

    try {
        const { name, email, number, pass } = req.body;
        const data = { name, email, number }
        await AuthService.registerUser(data, pass);
        await AuthService.sendVerificationEmail(data.email);

        res.status(201).json({ message: 'Verification email sent' });

    } catch (error) {
        return errorHandler('Register User API', error, res, AUTH_ERROR_MAP);
    }
}