import { type EmailsSendOptions, MailChannels } from "@mailchannels/sdk";

const mailchannels = new MailChannels(process.env.MAILCHANNELS_API_KEY!);

export const sendEmail = async (options: EmailsSendOptions, dryRun = false) => {
  return mailchannels.emails
    .send(options, dryRun)
    .then(({ data, error }) => {
      if (error) {
        console.error("Failed to send email", { type: error.type, statusCode: error.statusCode });
      }
      else if (data.results?.some(result => result.status === "failed")) {
        console.error("Failed to send email", { requestId: data.requestId });
      }
    })
    .catch(() => {
      console.error("Unexpected failure while sending email");
    });
};
