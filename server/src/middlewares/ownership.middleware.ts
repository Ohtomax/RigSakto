import { Response, Request, NextFunction } from 'express';
import { Role, AuthRequest } from '@/middlewares/auth.types.js';
import { verifyAdminOrStaff } from '@/middlewares/auth.middleware.js';

export const isOwner = async (paramName: string = 'firebase_uid') => {
    return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
        const loggedUID = req.user?.uid;
        if (!loggedUID) {
            res.status(401).json({ messag.e: 'Unauthorized'});
            return;
        }

        if (req.user?.admin === true || req.user?.staff === true) {
            await verifyAdminOrStaff(req, res, next);
            return;
        }

        const targetUID = req.params[paramName] || req.body?.[paramName];
        if (loggedUID !== targetUID) {
            res.status(403).json({ message: 'Forbidden: You can only access your own data' });
            return;
        }
        next();
    }
}