// Makes the shop's admin from ADMIN_EMAIL and ADMIN_PASSWORD: `npm run create-admin -w api`.
// Run it again to change the password. Unlike the seed, it also works in production.
import mongoose from "mongoose";
import { env } from "../config/env.ts";
import { DB_SERVER_SELECTION_TIMEOUT_MS } from "../constants/server.ts";
import { hashPassword } from "../modules/auth/password.ts";
import { deleteSessionsOfUser } from "../modules/auth/sessions.repository.ts";
import { saveAdmin } from "../modules/users/users.repository.ts";

const ADMIN_NAME = "Admin";

async function createAdmin() {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD first (see apps/api/.env.example)");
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
    await deleteSessionsOfUser(adminId);
    console.info(`${env.ADMIN_EMAIL} is now an admin`);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await createAdmin();
