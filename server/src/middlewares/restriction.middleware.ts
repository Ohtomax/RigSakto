import type { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '@/middlewares/auth.types.js';
import { prisma } from '../../config/db.ts';

export const checkRestriction = async (req: AuthRequest, res: Response, next: NextFunction): Promise<any> => {
    const uid = req.user?.uid;


    if (!uid) {
        return res.status(401).json({ error: "Unauthorized, No user found" });
    }


    try {
        const user = await prisma.users.findUnique({
            where: { firebase_uid: uid },
            select: { restricted: true }
        });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        if (user.restricted) {
            return res.status(403).json({ error: "Access denied, you are restricted" });
        }

        next();
    } catch (error) {
        return next(error);
    }
}