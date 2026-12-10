import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create account — MYStudio",
  description: "Create your MYStudio freelancer workspace.",
};

export default function SignupPage() {
  return <SignupForm />;
}
