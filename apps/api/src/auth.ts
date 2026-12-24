import bcrypt from 'bcryptjs';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from './db.js';
import { unauthorized } from './errors.js';
import { mapUser } from './mappers.js';

export interface JwtUser {
  sub: string;
  email: string;
  role: string;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: JwtUser;
    user: JwtUser;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function authenticate(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  try {
    await request.jwtVerify();
  } catch {
    throw unauthorized();
  }
}

export async function getCurrentUser(request: FastifyRequest) {
  const user = await prisma.user.findUnique({ where: { id: request.user.sub } });
  if (!user) {
    throw unauthorized('Session is no longer valid');
  }
  return mapUser(user);
}
