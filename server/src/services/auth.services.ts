import { auth } from '../../config/firebase.js';
import { FirebaseAuthError  } from 'firebase-admin/auth';
import * as AuthRepository from '@/repositories/auth.repository.js';
import { prisma } from '../../config/db.js';
import { Prisma } from '@/generated/prisma/client.js';
