import sanitizeHtml from "sanitize-html";
import jwt from 'jsonwebtoken';

if(!process.env.JWT_SECRET){
    throw new Error('JWT secret key is not configured');
}


