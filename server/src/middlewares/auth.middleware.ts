import { Request, Response, NextFunction } from 'express';
import { Role, AuthRequest } from '@/middlewares/auth.types.js';
import { auth } from '../../config/firebase.ts';
import { Auth } from 'firebase-admin/auth';


export const verifyFirebaseToken = async(req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];

    if(!token){
        res.status(401).send({  error: "No token provided - Unauthorized"});
        return;
    }

    try{
        const decode = await auth.verifyIdToken(token, true);
        req.user = decode;
        next();
    }catch(error){
        res.status(401).send({ error: "Invalid token or Expired token - Unauthorized"});
    }
};


export const verifyAdmin = async(req: AuthRequest, res: Response, next: NextFunction) => {
    if(req.user?.admin !== true){
        res.status(403).send({ error: "Unauthorized, Admin access only!"});
        return;
    }
    next();
}


export const verifyAdminOrStaff = async(req: AuthRequest, res: Response, next: NextFunction ) => {
    if(req.user?.staff !== true || req.user?.admin !== true){
         res.status(403).send({ error: "Unauthorized, Admin or Staff access only!"});
        return;
    }
    
    next();
}