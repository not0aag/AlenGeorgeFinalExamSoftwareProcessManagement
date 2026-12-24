import { loginSchema } from '@cadence/shared';
import { prisma } from '../db.js';
import { unauthorized } from '../errors.js';
import { mapUser } from '../mappers.js';
import { verifyPassword } from '../auth.js';

export async function login(payload: unknown) {
  const input = loginSchema.parse(payload);
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw unauthorized('Invalid email or password');
  }
  return mapUser(user);
}
