import { Request, Response, NextFunction } from 'express';
import { Role, AuthRequest } from '@/middlewares/auth.types.js';
import { auth } from '../../config/firebase.ts';
import { Auth } from 'firebase-admin/auth';
import { prisma } from '../../config/db.js';


export const verifyFirebaseToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        res.status(401).send({ error: "No token provided - Unauthorized" });
        return;
    }

    try {
        const decode = await auth.verifyIdToken(token, true);
        req.user = decode;
        next();
    } catch (error) {
        res.status(401).send({ error: "Invalid token or Expired token - Unauthorized" });
    }
};


export const verifyAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {

    const user = req.user;

    if (!user?.uid) {
        res.status(404).send({ error: "User not found!" });
        return;
    }

    try {
        const userUID = await prisma.users.findFirst({
            where: { firebase_uid: user.uid }
        });

        if (!userUID) {
            res.status(404).send({ error: "User not found!" });
            return;
        }

        if (user.admin !== true && userUID.role !== "ADMIN") {
            res.status(403).send({ error: "Unauthorized, Admin access only!" });
            return;
        }

    } catch (error) {
        next(error);
        return
    }
}


export const verifyAdminOrStaff = async (req: AuthRequest, res: Response, next: NextFunction) => {

    const user = req.user;

    if (!user?.uid) {
        res.status(404).send({ error: "User not found!" });
        return;
    }

    try {
        const userUID = await prisma.users.findUnique({
            where: { firebase_uid: user.uid }
        });

        if (!userUID) {
            res.status(404).send({ error: "User not found!" });
            return;
        }

        if ((user.staff !== true && userUID.role !== "STAFF") || (user.admin !== true && userUID.role !== "ADMIN")) {
            res.status(403).send({ error: "Unauthorized, Admin or Staff access only!" });
            return;
        }

    } catch (error) {
        next(error);
        return;
    }
}