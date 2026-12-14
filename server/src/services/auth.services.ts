import { auth } from '../../config/firebase.js';
import { Auth, FirebaseAuthError } from 'firebase-admin/auth';
import * as AuthRepository from '@/repositories/auth.repository.js';
import { prisma } from '../../config/db.js';
import { Prisma } from '@/generated/prisma/client.js';
import { ServiceError } from '@/utils/error-handler/serviceError.js';
import { role } from '@/generated/prisma/enums.js';
import { UpdateUserInfo } from '@/repositories/auth.repository.js';
import * as Mailer from '@/utils/Mailer/mailer.js';

type RegisterUserInput = Pick<
    Prisma.UsersCreateInput,
    'name' | 'email' | 'number'
>;


export const registerUser = async (data: RegisterUserInput, pass: string): Promise<Prisma.UsersCreateInput> => {

    const normalizedEmail = data.email.trim().toLowerCase();

    const existingEmail = await AuthRepository.findEmailUser(data.email);

    if (existingEmail) {
        throw new ServiceError('EMAIL_ALREADY_IN_USE', 'This email is already in used please use another email');
    }

    let userRecord = null;

    userRecord = await auth.createUser({
        email: normalizedEmail,
        password: pass,
        phoneNumber: data.number,
        displayName: data.name
    });

    try {
        await AuthRepository.registerUser({
            firebase_uid: userRecord.uid,
            name: data.name,
            email: data.email,
            number: data.number,
            role: role.USERS
        });

    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError
            &&
            error.code === 'P2002'
        ) {
            try {
                await auth.deleteUser(userRecord.uid);
            } catch (error) {
                console.error('Firebase registration rollback failed', { userRecord });
            }

            throw error;
        }

        const savedUser = await AuthRepository.findUserByUid(userRecord.uid).catch(() => null);

        if (savedUser) {
            console.error('PostgreSQL registration could not be confirmed');
        }
    }

    return {
        firebase_uid: userRecord.uid,
        name: data.name,
        email: data.email,
        number: data.number,
        role: role.USERS
    }
}


export const updateUserInfo = async (uid: string, data: UpdateUserInfo) => {
    const user = await AuthRepository.findUserByUid(uid);
    if (!user) {
        throw new ServiceError("USER_NOT_FOUND", 'User not found');
    }

    const firebaseUpdate: Record<string, unknown> = {}

    if (data.name && typeof data.name === 'string') {
        firebaseUpdate.displayName === data.name;
    }

    if (data.email && typeof data.email === 'string') {
        firebaseUpdate.email === data.email;
    }

    if (data.number && typeof data.number === 'string') {
        firebaseUpdate.number === data.number;
    }


    const oldRecord = await auth.getUser(uid);

    if (Object.keys(firebaseUpdate).length > 0) {
        await auth.updateUser(uid, firebaseUpdate);
    }

    try {
        await AuthRepository.updateUserInfo(uid, data);
    } catch (error) {
        try {
            const rollBack: Record<string, unknown> = {};
            if (firebaseUpdate.displayName) rollBack.displayName = oldRecord.displayName;
            if (firebaseUpdate.number) rollBack.displayName = oldRecord.phoneNumber;
            if (firebaseUpdate.email) rollBack.email = oldRecord.email;

            if (Object.keys(rollBack).length > 0) {
                await auth.updateUser(uid, rollBack);
            }
        } catch (rollBackError) {
            console.error('[UPDATE PROFILE FAILED] Rollback failed', rollBackError);
        }
        throw error;
    }
}


export const restrictUser = async (uid: string) => {
    const user = await AuthRepository.findUserByUid(uid);
    if (!user) {
        throw new ServiceError("USER_NOT_FOUND", 'User not found');
    }

    if (user.role === role.ADMIN) {
        throw new ServiceError("ADMIN_CANNOT_BE_RESTRICTED", 'Admin cannot be restricted');
    }

    try {
        await AuthRepository.restrictUser(uid);

        await Mailer.RestrictUserMailer(user.email);
    } catch (error) {
        throw error;
    }
}


export const findUserUid = async (uid: string) => {
    const result = await AuthRepository.findUserByUid(uid);
    
    return result;
}


export const findAllUser = async () => {
    const result = await AuthRepository.findAllUsers();
    
    return result;
}

export const forgetPassword = async (email: string) => {
    try {
        const user = await AuthRepository.findEmailUser(email);

        if (!user) {
            throw new ServiceError("USER_NOT_FOUND_FAILED_TO_SEND_FORGET_PASSWORD", 'User not found, please input an existing user email');
        }

        const resetLink = await auth.generatePasswordResetLink(email,);

        await Mailer.forgetPasswordMailer(email, resetLink);
    } catch (error) {
        throw error;
    }
}

export const sendVerificationEmail = async (email: string) => {
    const user = await auth.getUserByEmail(email);
    if (!user) {
        throw new ServiceError('USER_NOT_FOUND_FAILED_TO_SEND_VERIFCATION_EMAIL', 'User not found, please input an existing user email')
    }

    if (user.emailVerified) {
        throw new ServiceError("USER_ALREADY_VERIFIED", 'User is already verified');
    }

    if (!user.email) {
        throw new ServiceError("USER_EMAIL_DOES_NOT_EXIST", 'User do not have email');
    }

    const verificationEmail = await auth.generateEmailVerificationLink(user.email);

    await Mailer.sendVerificationMailer(email, verificationEmail);

}