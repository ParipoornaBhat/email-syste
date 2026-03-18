"use server";

import nodemailer from "nodemailer";
import { env } from "@/env";
import { z } from "zod";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: env.SMTP_EMAIL,
    pass: env.SMTP_PASSWORD,
  },
});

const emailSchema = z.object({
  to: z.string().optional(),
  cc: z.string().optional(),
  bcc: z.string().optional(),
  subject: z.string().min(1, "Subject is required"),
  html: z.string().min(1, "Email body is required"),
}).refine(
  (data) => {
    return !!(data.to?.trim() || data.cc?.trim() || data.bcc?.trim());
  },
  {
    message: "At least one recipient (To, CC, or BCC) is required",
    path: ["to"],
  }
);

export async function sendEmailAction(formData: FormData) {
  try {
    const rawData = {
      to: formData.get("to")?.toString() || undefined,
      cc: formData.get("cc")?.toString() || undefined,
      bcc: formData.get("bcc")?.toString() || undefined,
      subject: formData.get("subject")?.toString() || "",
      html: formData.get("html")?.toString() || "",
    };

    const validatedData = emailSchema.parse(rawData);

    const info = await transporter.sendMail({
      from: `"Emailing System" <${env.SMTP_EMAIL}>`,
      to: validatedData.to || undefined,
      cc: validatedData.cc || undefined,
      bcc: validatedData.bcc || undefined,
      subject: validatedData.subject,
      html: validatedData.html,
    });

    return { success: true, data: info.messageId };
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return { success: false, error: "Validation error: " + (err.errors[0]?.message || "Invalid fields") };
    }
    return { success: false, error: err.message || "Failed to send email" };
  }
}
