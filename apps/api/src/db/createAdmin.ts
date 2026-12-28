// Makes the shop's admin from ADMIN_EMAIL and ADMIN_PASSWORD: `npm run create-admin`.
// Run it again to change the password. Unlike the seed, it also works in production.
import mongoose from "mongoose";
import { env } from "#config/env";
import { DB_SERVER_SELECTION_TIMEOUT_MS } from "#constants/server";
import { hashPassword } from "#modules/auth/password";
import { deleteRefreshTokensOfUser } from "#modules/auth/refreshTokens.repository";
import { saveAdmin } from "#modules/users/users.repository";

const ADMIN_NAME = "Admin";

async function createAdmin() {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    console.error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD in apps/api/.env first (not in .env.example, which is only the template)",
    );
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: DB_SERVER_SELECTION_TIMEOUT_MS,
    });
    const adminId = await saveAdmin({
      name: ADMIN_NAME,
      email: env.ADMIN_EMAIL,
      passwordHash: await hashPassword(env.ADMIN_PASSWORD),
    });
    // Whoever was signed in to this account before must sign in with the new password.
    await deleteRefreshTokensOfUser(adminId);
    console.info(`${env.ADMIN_EMAIL} is now an admin`);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await createAdmin();
