import { subtle } from "node:crypto";
import { Buffer } from "node:buffer";
import { $fetch } from "./fetch";
import { stripPemHeaders } from "./strip-pem-headers";
import type { WebhooksVerifyOptions } from "../types/webhooks/verify";

export const HMAC_SHA256 = { name: "HMAC", hash: "SHA-256" };
export const ED25519 = { name: "Ed25519", namedCurve: "Ed25519" };
export const encoder = new TextEncoder();

export const DEFAULT_MAX_AGE = 300; // 5 minutes

const HEADER_CONTENT_DIGEST = "content-digest";
const HEADER_SIGNATURE = "signature";
const HEADER_SIGNATURE_INPUT = "signature-input";

const signingKeyCache = new Map<string, string>();

const validateContentDigest = async (header: string, body: string) => {
  const match = header.match(/^(.*?)=:(.*?):$/);
  if (!match) return false;

  const [, algorithm, hash] = match;
  if (!algorithm || !hash) return false;

  const normalizedAlgorithm = algorithm.replace("-", "").toLowerCase();

  if (!["sha256"].includes(normalizedAlgorithm)) return false;

  const signatureBuffer = await subtle.digest(HMAC_SHA256.hash, encoder.encode(body));
  const computedHash = Buffer.from(signatureBuffer).toString("base64");
  return computedHash === hash;
};

const extractSignature = (signatureHeader: string, name: string): string | null => {
  // The input parser restricts names to word characters before interpolation.
  const signatureMatch = signatureHeader.match(
    new RegExp(`(?:^|,\\s*)${name}=:([^:]+):(?=\\s*(?:,|$))`)
  );
  return signatureMatch && signatureMatch[1] ? signatureMatch[1] : null;
};

const extractInputValues = (header: string) => {
  const regex = /^(\w+)=\(([^)]+)\);created=(\d+);alg="([^"]+)";keyid="([^"]+)"$/;
  const match = header.match(regex);

  if (!match || match[2] !== "\"content-digest\"") return null;

  return {
    name: match[1]!,
    parameters: header.slice(header.indexOf("=") + 1),
    timestamp: Number.parseInt(match[3]!, 10),
    algorithm: match[4],
    keyId: match[5]
  };
};

export async function isValidWebhook (options: WebhooksVerifyOptions) {
  const { payload, headers, cache = true } = options;

  const contentDigest = headers[HEADER_CONTENT_DIGEST];
  const messageSignature = headers[HEADER_SIGNATURE];
  const signatureInput = headers[HEADER_SIGNATURE_INPUT];

  if ((!payload || !contentDigest || !messageSignature || !signatureInput)
  || !(await validateContentDigest(contentDigest, payload))
  ) return false;

  const values = extractInputValues(signatureInput);
  if (!values) return false;

  const signature = extractSignature(messageSignature, values.name);
  if (!signature) return false;

  const maxAge = options.maxAgeSeconds ?? DEFAULT_MAX_AGE;
  const maxSkew = options.maxSkewSeconds;

  const now = Math.floor(Date.now() / 1000);

  if (
    now - values.timestamp > maxAge
    || (maxSkew !== undefined && values.timestamp - now > maxSkew)
  ) {
    return false;
  }

  const signingString = `"content-digest": ${contentDigest}
"@signature-params": ${values.parameters}`;

  let publicKey = options.publicKey;

  if (!publicKey && values.keyId) {
    if (cache) {
      publicKey = signingKeyCache.get(values.keyId);
    }

    if (!publicKey) {
      type PublicKeyResponse = { id: string, key: string };
      const publicKeyResponse = await $fetch<PublicKeyResponse>("/tx/v1/webhook/public-key", {
        baseURL: "https://api.mailchannels.net",
        query: { id: values.keyId }
      }).catch(() => null);
      if (!publicKeyResponse) return false;

      publicKey = publicKeyResponse.key;
      if (cache && publicKey) {
        signingKeyCache.set(values.keyId, publicKey);
      }
    }
  }

  if (!publicKey) return false;
  publicKey = stripPemHeaders(publicKey);

  const encoding = "base64";
  const format = "spki";

  const publicKeyBuffer = Buffer.from(publicKey, encoding);
  const webhookSignatureBuffer = Buffer.from(signature, encoding);

  const key = await subtle.importKey(format, publicKeyBuffer, ED25519, false, ["verify"]);
  return subtle.verify(ED25519.name, key, webhookSignatureBuffer, encoder.encode(signingString));
}
