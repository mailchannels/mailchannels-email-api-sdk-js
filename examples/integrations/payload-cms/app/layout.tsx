import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Payload Email MailChannels Playground",
  description: "Server-to-server email sending through the MailChannels Payload adapter."
};

export default function RootLayout ({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
