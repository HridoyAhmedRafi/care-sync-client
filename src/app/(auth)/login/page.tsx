import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Sign in",
  description: "Sign in to your CareSync patient, doctor or clinic account.",
};

export default function LoginPage() {
  return <LoginForm />;
}
