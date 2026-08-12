/**
 * lib/bcrypt.ts
 *
 * Password hashing helpers.
 *
 * WHY BCRYPT:
 * Plain password hashing (MD5, SHA256) is fast — which is bad for passwords.
 * Bcrypt is intentionally slow and includes a work factor (saltRounds) that
 * you can increase as hardware gets faster. It also automatically salts the
 * hash, preventing rainbow table attacks.
 *
 * WHY ISOLATED:
 * Business logic in services calls hashPassword/comparePassword without
 * needing to know which library implements it.
 */

import bcrypt from 'bcryptjs';

// saltRounds: higher = slower = more secure. 12 is a good production value.
const SALT_ROUNDS = 12;

export async function hashPassword(plaintext: string): Promise<string> {
  return bcrypt.hash(plaintext, SALT_ROUNDS);
}

export async function comparePassword(
  plaintext: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plaintext, hashed);
}
