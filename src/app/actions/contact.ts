"use server";

import nodemailer from "nodemailer";
import { site } from "@/data/site";

type Field = "name" | "email" | "message";

export interface ContactState {
  status: "idle" | "sent" | "invalid" | "failed";
  errors?: Partial<Record<Field, string>>;
  values?: Record<Field, string>;
  sentTo?: string;
}

export async function sendMessage(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const read = (key: string, max: number) =>
    String(formData.get(key) ?? "").trim().slice(0, max);

  const values = {
    name: read("name", 100).replace(/\s+/g, " "),
    email: read("email", 200),
    message: read("message", 5000),
  };

  // Honeypot: report success so the bot moves on, but send nothing.
  if (read("company_site", 200)) {
    return { status: "sent", sentTo: values.email };
  }

  const errors: ContactState["errors"] = {};
  if (values.name.length < 2) errors.name = "Enter your name.";
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(values.email)) {
    errors.email = "Enter an email address I can reply to, like name@example.com.";
  }
  if (values.message.length < 10) errors.message = "Write at least 10 characters.";
  if (Object.keys(errors).length > 0) return { status: "invalid", errors, values };

  const password = process.env.GMAIL_APP_PASSWORD;
  if (!password) {
    console.error("Contact form: GMAIL_APP_PASSWORD is not set, so nothing was sent.");
    return { status: "failed", values };
  }

  const user = process.env.GMAIL_USER || site.email;
  try {
    await nodemailer
      .createTransport({
        service: "gmail",
        auth: { user, pass: password },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 8000,
      })
      .sendMail({
        from: { name: "Portfolio contact form", address: user },
        to: site.email,
        replyTo: { name: values.name, address: values.email },
        subject: `Portfolio message from ${values.name}`,
        text: `${values.message}\n\n${values.name}\n${values.email}`,
      });
    return { status: "sent", sentTo: values.email };
  } catch (error) {
    console.error("Contact form: sending failed.", error);
    return { status: "failed", values };
  }
}
