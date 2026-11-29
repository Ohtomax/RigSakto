import { prisma } from '../../config/db.js';
import type {Prisma} from '@/generated/prisma/client.js';
import {role} from '@/generated/prisma/enums.js';

export const registerUser = async(data: Prisma.UsersCreateInput): Promise<Prisma.UsersCreateInput> => {
    return prisma.users.create({
        data
    })
}

export const updateUserInfo = async(uid: string, data: Omit<Prisma.UsersUpdateInput, 'firebase_uid'> ): Promise<Prisma.UsersUpdateInput> => {
    return prisma.users.update({
        where: {firebase_uid: uid},
        data
    })
}

export const restricUser = async(uid: string) => {
    return prisma.users.update({
        where: {firebase_uid: uid},
        data: {restricted: true}     
    })
}

export const findUserByUid = async(uid: string) =>{
    return prisma.users.findUnique({
        where: {firebase_uid: uid}
    })
}

export const findAllUser = async() => {
    return prisma.users.findMany({
        orderBy: {name: 'asc'},
    })
}

