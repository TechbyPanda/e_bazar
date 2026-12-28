import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
// One of OWASP's recommended scrypt settings. Slow on purpose, so guessing passwords in bulk is expensive; of the
// equally strong settings, this one needs the least memory (16 MB), so many sign-ins at once don't exhaust the server.
const COST: ScryptOptions = { N: 2 ** 14, r: 8, p: 5 };

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, COST, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

/** "<salt>:<key>" in hex. The random salt gives two people with the same password different hashes. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey(password, salt);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  const [salt = "", expectedKey = ""] = passwordHash.split(":");
  const expected = Buffer.from(expectedKey, "hex");
  const key = await deriveKey(password, Buffer.from(salt, "hex"));
  // Compares in constant time, so the time taken doesn't reveal how much of the hash matched.
  return expected.length === key.length && timingSafeEqual(expected, key);
}
