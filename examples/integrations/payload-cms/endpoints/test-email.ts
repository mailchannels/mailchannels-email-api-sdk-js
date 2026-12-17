import { timingSafeEqual } from "node:crypto";
import type { Endpoint } from "payload";

type TestEmailMessage = {
  to: string;
  subject: string;
  text: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const bearerTokenPattern = /^Bearer\s+(\S+)$/i;

export const mailChannelsApiKey = process.env.MAILCHANNELS_API_KEY?.trim() ?? "";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isTestEmailMessage = (value: unknown): value is TestEmailMessage => {
  if (
    !isRecord(value) ||
    typeof value.to !== "string" ||
    typeof value.subject !== "string" ||
    typeof value.text !== "string"
  ) {
    return false;
  }

  const to = value.to.trim();
  const subject = value.subject.trim();

  return (
    emailPattern.test(to) &&
    to.length <= 254 &&
    subject.length > 0 &&
    subject.length <= 200 &&
    !/[\r\n]/.test(subject) &&
    value.text.trim().length > 0 &&
    value.text.length <= 10_000
  );
};

const hasValidBearerToken = (authorizationHeader: string | null, expectedToken: string) => {
  if (!expectedToken) {
    return false;
  }

  const match = bearerTokenPattern.exec(authorizationHeader ?? "");

  if (!match) {
    return false;
  }

  const providedToken = Buffer.from(match[1]);
  const expectedTokenBuffer = Buffer.from(expectedToken);

  return (
    providedToken.length === expectedTokenBuffer.length &&
    timingSafeEqual(providedToken, expectedTokenBuffer)
  );
};

export const testEmailEndpoint: Endpoint = {
  path: "/test-email",
  method: "post",
  handler: async (req) => {
    const endpointToken = process.env.EMAIL_ENDPOINT_TOKEN?.trim();

    if (!endpointToken) {
      return Response.json(
        { error: "Email endpoint authentication is not configured." },
        { status: 503 }
      );
    }

    if (!hasValidBearerToken(req.headers.get("authorization"), endpointToken)) {
      return Response.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (!mailChannelsApiKey) {
      return Response.json({ error: "MailChannels email is not configured." }, { status: 503 });
    }

    let body: unknown;

    try {
      body = await (req as Request).json();
    }
    catch (error) {
      if (error instanceof SyntaxError) {
        return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
      }

      throw error;
    }

    if (!isTestEmailMessage(body)) {
      return Response.json(
        { error: "Provide a valid recipient, subject, and message." },
        { status: 400 }
      );
    }

    const sendEmail = req.payload.sendEmail;

    if (!sendEmail) {
      return Response.json(
        { error: "The Payload email adapter is not initialized." },
        { status: 503 }
      );
    }

    const result = await sendEmail({
      to: body.to.trim(),
      subject: body.subject.trim(),
      text: body.text
    });

    return Response.json({ data: result });
  }
};
