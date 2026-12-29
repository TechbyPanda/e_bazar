import nodemailer from "nodemailer";
import { env } from "./env.ts";

export type Mail = {
  /** The same for every try, so a mail program can recognise a second copy. */
  messageId: string;
  to: string;
  subject: string;
  text: string;
  attachments: { filename: string; content: Buffer }[];
};

export type SendMail = (mail: Mail) => Promise<void>;

// Without these, a mail server that doesn't answer would hold up the worker for minutes.
const transport = nodemailer.createTransport({
  url: env.SMTP_URL,
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 30_000,
});

export const sendMail: SendMail = async (mail) => {
  await transport.sendMail({ from: env.MAIL_FROM, ...mail });
};
