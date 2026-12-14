import type { Transport } from "nodemailer";
import {
  parseAddress,
  parseAddresses,
  parseAttachments,
  parseDkim,
  parseHeaders,
  parseIcalEvent,
  readMailChannelsOptions
} from "./utils";
import { MailChannelsTransportError } from "./errors";
import type {
  MailChannelsTransportInfo,
  MailChannelsTransportOptions,
  MailChannelsTransportSendMode
} from "./types";
import { Emails, MailChannelsClient } from "../../mailchannels";
import type {
  EmailsQueueResponse,
  EmailsSendOptions,
  EmailsSendResponse
} from "../../mailchannels";
import pkg from "../../../package.json";

export const mailchannelsTransport = <T extends MailChannelsTransportSendMode = "async">
(options: MailChannelsTransportOptions<T>): Transport<MailChannelsTransportInfo<T>> => {
  const {
    apiKey = "",
    sendMode = "async",
    ...clientOptions
  } = options;

  const client = new MailChannelsClient(apiKey, clientOptions);
  const emails = new Emails(client);
  const isSync = sendMode === "sync";

  const transport: Transport<MailChannelsTransportInfo<T>> = {
    name: "MailChannelsTransport",
    version: pkg.version,
    send (mail, callback) {
      const sentMessageInfo: MailChannelsTransportInfo<T> = {
        messageId: null,
        accepted: [],
        rejected: [],
        envelope: mail.message?.getEnvelope() ?? { from: false, to: [] },
        response: null
      };

      const options = readMailChannelsOptions(mail.data, isSync);
      if (options instanceof Error) {
        return callback(options, sentMessageInfo);
      }

      const { dryRun, mailchannelsOptions } = options;

      const hasExplicitEnvelopeFrom = mail.data?.envelope?.from !== undefined;
      const hasExplicitEnvelopeRecipients =
        mail.data?.envelope?.to !== undefined ||
        mail.data?.envelope?.cc !== undefined ||
        mail.data?.envelope?.bcc !== undefined;

      mail.normalize(async (err, data) => {
        if (!data || err)
          return callback(
            err || new Error("Failed to normalize mail data"),
            sentMessageInfo
          );
        try {
          let attachments = parseAttachments(data.attachments);

          if (data.icalEvent) {
            const icalAttachment = parseIcalEvent(data.icalEvent);
            attachments = attachments ? [...attachments, icalAttachment] : [icalAttachment];
          }

          if (data.envelope?.from === false) {
            return callback(new Error("A null envelope sender is not supported"), sentMessageInfo);
          }

          if (hasExplicitEnvelopeRecipients) {
            return callback(
              new Error("Overriding envelope recipients is not supported"), sentMessageInfo
            );
          }

          const sendOptions: EmailsSendOptions = {
            ...mailchannelsOptions,
            from: parseAddress(data.from)!,
            replyTo: parseAddress(data.replyTo),
            to: parseAddresses(data.to)!,
            cc: parseAddresses(data.cc),
            bcc: parseAddresses(data.bcc),
            subject: data.subject || "",
            text: data.text?.toString() || "",
            html: data.html?.toString() || "",
            headers: parseHeaders(data.headers),
            attachments,
            dkim: parseDkim(data.dkim),
            envelopeFrom: hasExplicitEnvelopeFrom ? parseAddress(data.envelope?.from) : undefined
          };

          const sdkResponse = isSync
            ? await emails.send(sendOptions, dryRun)
            : await emails.queue(sendOptions);

          sentMessageInfo.response = sdkResponse as T extends "sync"
            ? EmailsSendResponse
            : EmailsQueueResponse;

          if (sdkResponse.error) {
            callback(new MailChannelsTransportError(sdkResponse.error), sentMessageInfo);
            return;
          }

          if ("results" in sdkResponse.data && sdkResponse.data.results?.[0]) {
            const result = sdkResponse.data.results[0];
            sentMessageInfo.messageId = result.messageId;
            switch (result.status) {
              case "sent":
                // `envelope.to` includes all recipients (to, cc, bcc)
                sentMessageInfo.accepted = sentMessageInfo.envelope.to;
                break;
              case "failed":
                sentMessageInfo.rejected = sentMessageInfo.envelope.to;
                break;
            }
          }

          callback(null, sentMessageInfo);
        }
        catch (error) {
          const sendError = error instanceof Error
            ? error
            : new Error("Failed to send the message");
          callback(sendError, sentMessageInfo);
        }
      });
    }
  };

  return transport;
};
