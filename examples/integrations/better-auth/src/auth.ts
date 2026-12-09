import { betterAuth } from "better-auth";
import { emailOTP, magicLink } from "better-auth/plugins";
import { sendEmail } from "./email.ts";

export const auth = betterAuth({
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      void sendEmail({
        from: "Acme Corporation <acme@example.com>",
        to: user.email,
        subject: "Verify your email address",
        text: `Click the link to verify your email: ${url}`
      });
    }
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      void sendEmail({
        from: "Acme Corporation <acme@example.com>",
        to: user.email,
        subject: "Reset your password",
        text: `Click the link to reset your password: ${url}`
      });
    }
  },
  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        void sendEmail({
          from: "Acme Corporation <acme@example.com>",
          to: email,
          subject: "Sign in to Acme Corporation",
          text: `Click the link to sign in: ${url}`
        });
      }
    }),
    emailOTP({
      sendVerificationOTP: async ({ email, otp, type }) => {
        const subjects = {
          "sign-in": "Your sign-in code",
          "email-verification": "Your email verification code",
          "forget-password": "Your password reset code",
          "change-email": "Your email change code"
        };
        void sendEmail({
          from: "Acme Corporation <acme@example.com>",
          to: email,
          subject: subjects[type],
          text: `Your code is ${otp}.`
        });
      }
    })
  ]
});
