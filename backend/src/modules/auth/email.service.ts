import { ServerClient } from "postmark";
import { AppError } from "../../shared/AppError.js";

interface TransactionalEmail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export const sendTransactionalEmail = async ({
  to,
  subject,
  text,
  html,
}: TransactionalEmail): Promise<void> => {
  const serverToken = process.env.POSTMARK_SERVER_TOKEN;
  const from = process.env.POSTMARK_FROM_EMAIL;
  if (!serverToken || !from) {
    throw new AppError("Email delivery is not configured.", 503);
  }

  const postmark = new ServerClient(serverToken);
  try {
    const result = await postmark.sendEmail({
      From: from,
      To: to,
      Subject: subject,
      TextBody: text,
      HtmlBody: html,
    });
    if (result.ErrorCode !== 0) {
      console.error("Postmark email delivery failed", {
        errorCode: result.ErrorCode,
        message: result.Message,
      });
      throw new AppError("Email delivery failed. Please try again later.", 502);
    }
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error("Postmark email request failed", error);
    throw new AppError("Email delivery failed. Please try again later.", 502);
  }
};
