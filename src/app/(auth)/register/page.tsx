import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Create account",
  description:
    "Create a CareSync patient account or apply as a verified Doctor or Clinic.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
