import type { Metadata } from "next";
import { AuthBackdrop } from "@/components/auth/auth-backdrop";
import { UpdatePasswordForm } from "@/components/auth/update-password-form";

export const metadata: Metadata = {
  title: "Set new password — MYStudio",
  description: "Choose a new password for your MYStudio account.",
};

export default function UpdatePasswordPage() {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center px-4 py-12">
      <AuthBackdrop />
      <main className="relative z-10 flex w-full justify-center">
        <UpdatePasswordForm />
      </main>
    </div>
  );
}
