import { prisma } from '../../config/db.js';
import type { Prisma, Users } from '@/generated/prisma/client.js';

export type UpdateUserInfo = Partial<Pick<Users, 'name' | 'email' | 'number'>>

export const registerUser = async (data: Prisma.UsersCreateInput): Promise<Prisma.UsersCreateInput> => {
    return prisma.users.create({
        data
    })
}

export const updateUserInfo = async (uid: string, data: UpdateUserInfo): Promise<UpdateUserInfo> => {
    return prisma.users.update({
        where: { firebase_uid: uid },
        data
    })
}

export const restrictUser = async (uid: string) => {
    return prisma.users.update({
        where: { firebase_uid: uid },
        data: { restricted: true }
    })
}

export const findUserByUid = async (uid: string) => {
    return prisma.users.findUnique({
        where: { firebase_uid: uid }
    })
}

export const findAllUsers = async () => {
    return prisma.users.findMany({
        orderBy: { name: 'asc' },
    })
}


export const findEmailUser = async (email: string) => {
    return prisma.users.findFirst({
        where: { email }
    })
}

