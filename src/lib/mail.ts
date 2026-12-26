import { appendFile } from 'node:fs/promises'
import nodemailer from 'nodemailer'

type Mail = { to: string; subject: string; text: string }

let transport: ReturnType<typeof nodemailer.createTransport> | undefined

export async function sendMail(mail: Mail): Promise<void> {
  // Automated tests read their emails from this file.
  if (process.env.MAIL_OUTBOX_FILE) {
    await appendFile(process.env.MAIL_OUTBOX_FILE, JSON.stringify(mail) + '\n')
    return
  }
  if (!process.env.SMTP_URL) {
    if (process.env.NODE_ENV === 'production') throw new Error('SMTP_URL is not set')
    console.info(`\n--- Email to ${mail.to}: ${mail.subject}\n${mail.text}\n---\n`)
    return
  }
  transport ??= nodemailer.createTransport(process.env.SMTP_URL)
  await transport.sendMail({ from: process.env.MAIL_FROM, ...mail })
}
