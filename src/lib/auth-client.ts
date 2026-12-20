import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

const PRODUCTION_FRONTEND_ORIGIN = "https://care-sync-client-tawny.vercel.app";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

const isProductionFrontend =
  typeof window !== "undefined" &&
  window.location.origin === PRODUCTION_FRONTEND_ORIGIN;

export const AUTH_BASE_URL = isProductionFrontend
  ? PRODUCTION_FRONTEND_ORIGIN
  : API_BASE_URL;

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false, input: false },
        accountType: { type: "string", required: false, input: true },
        approvalStatus: { type: "string", required: false, input: false },
      },
    }),
  ],
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
