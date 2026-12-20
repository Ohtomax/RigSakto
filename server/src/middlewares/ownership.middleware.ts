import { Response, Request, NextFunction } from 'express';
import { Role, AuthRequest } from '@/middlewares/auth.types.js';
import { verifyAdminOrStaff } from '@/middlewares/auth.middleware.js';
import { prisma } from '../../config/db.js';

export const isOwner = (paramName: string = 'firebase_uid') => {
    return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {

        const loggedUID = req.user;
        if (!loggedUID) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }

        try {
            const userUID = await prisma.users.findFirst({
                where: { firebase_uid: loggedUID.uid }
            });

            if ((userUID?.role !== "ADMIN" && userUID?.role !== "STAFF")) {
                res.status(403).send({ error: "Forbidden: You can only access your own data" });
                return;
            }
        } catch (error) {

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