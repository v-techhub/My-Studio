import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset password — MYStudio",
  description: "Reset your MYStudio account password.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
