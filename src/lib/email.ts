const resendApiKey = process.env.RESEND_API_KEY;

type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

/**
 * Minimal transactional email transport.
 *
 * In development (or when no provider is configured) the message is logged so
 * verification and password-reset flows remain fully testable locally.
 */
export async function sendEmail({ to, subject, text, html }: SendEmailInput) {
  if (!resendApiKey) {
    console.info(
      `\n[deutschplan:email]\nTo: ${to}\nSubject: ${subject}\n${text}\n`,
    );
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "DeutschPlan <onboarding@resend.dev>",
      to,
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to send email: ${response.status}`);
  }
}
