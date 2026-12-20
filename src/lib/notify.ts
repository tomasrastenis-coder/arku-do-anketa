export type NotificationStatus = "sent" | "not_configured" | "error";

export type NotificationResult = {
  status: NotificationStatus;
  detail?: string;
};

const NOTIFY_TO = "tomas.rastenis@rzgroup.lt";

function env(name: string): string {
  return process.env[name]?.trim() ?? "";
}

export function emailConfigured(): boolean {
  const resend = env("RESEND_API_KEY") !== "" && env("RESEND_FROM") !== "";
  const smtp = env("SMTP_HOST") !== "" && (env("SMTP_FROM") !== "" || env("RESEND_FROM") !== "");
  return resend || smtp;
}

export async function sendSubmissionEmail(input: {
  submitterName: string;
  submittedAtVilnius: string;
  changedCount: number;
  reviewPath: string;
}): Promise<NotificationResult> {
  if (!emailConfigured()) {
    return { status: "not_configured" };
  }

  const subject = `Nauja ARKU D&O anketa: ${input.submitterName}`;
  const text = [
    "Gauta nauja ARKU kredito unijos vadovaujančių asmenų civilinės atsakomybės draudimo anketa.",
    "",
    `Pateikė: ${input.submitterName}`,
    `Laikas: ${input.submittedAtVilnius} (Europe/Vilnius)`,
    `Pakeistų 1 dalies laukų: ${input.changedCount}`,
    `Peržiūra: ${input.reviewPath}`,
  ].join("\n");

  try {
    if (env("RESEND_API_KEY") && env("RESEND_FROM")) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env("RESEND_API_KEY")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env("RESEND_FROM"),
          to: [NOTIFY_TO],
          subject,
          text,
        }),
      });
      if (!response.ok) {
        return { status: "error", detail: `Resend HTTP ${response.status}` };
      }
      return { status: "sent" };
    }

    const nodemailer = await import("nodemailer");
    const port = Number(env("SMTP_PORT") || "587");
    const transporter = nodemailer.createTransport({
      host: env("SMTP_HOST"),
      port: Number.isFinite(port) ? port : 587,
      secure: port === 465,
      auth:
        env("SMTP_USER") && env("SMTP_PASS")
          ? { user: env("SMTP_USER"), pass: env("SMTP_PASS") }
          : undefined,
    });
    await transporter.sendMail({
      from: env("SMTP_FROM") || env("RESEND_FROM"),
      to: NOTIFY_TO,
      subject,
      text,
    });
    return { status: "sent" };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Nežinoma el. pašto klaida";
    return { status: "error", detail };
  }
}
