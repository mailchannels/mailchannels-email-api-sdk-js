import { Buffer } from "node:buffer";
import mime from "mime";
import { decodeFilename } from "../internal/decode-filename";
import type { EmailsSendAttachment } from "../types/emails/send";

const base64Content = (data: ArrayBuffer | Uint8Array): string => {
  if (data instanceof ArrayBuffer) return Buffer.from(data).toString("base64");
  return Buffer.from(data.buffer, data.byteOffset, data.byteLength).toString("base64");
};

const guessContentType = (filename: string) => {
  return mime.getType(filename) || undefined;
};

type AttachmentOptions = Omit<EmailsSendAttachment, "content">;

export class Attachment {
  /**
   * Creates an attachment for email sending from raw bytes.
   * @param data - The attachment data.
   * @param options - Additional attachment options such as filename, type, and contentId.
   * @example
   * ```ts
   * const bytes = new Uint8Array([1, 2, 3]);
   * const attachment = Attachment.fromBytes(bytes, { filename: "example.txt" });
   * ```
   */
  static fromBytes (
    data: ArrayBuffer | Uint8Array,
    options: AttachmentOptions
  ): EmailsSendAttachment {
    const { filename, type, contentId } = options;
    const decodedFilename = decodeFilename(filename) || "attachment";

    return {
      content: base64Content(data),
      filename: decodedFilename,
      type: type || guessContentType(decodedFilename),
      contentId
    };
  }

  /**
   * Creates an attachment for email sending from a Blob object.
   * @param blob - The Blob object containing the attachment data.
   * @param options - Additional attachment options such as filename, type, and contentId.
   * @example
   * ```ts
   * const attachment = await Attachment.fromBlob(blob, { filename: "report.pdf" });
   * ```
   */
  static async fromBlob (blob: Blob, options: AttachmentOptions): Promise<EmailsSendAttachment> {
    if (!(blob instanceof Blob)) {
      throw new Error("Unable to create attachment: expected a Blob");
    }

    const bytes = await blob.arrayBuffer();

    return Attachment.fromBytes(bytes, {
      type: blob.type,
      ...options
    });
  }
}
