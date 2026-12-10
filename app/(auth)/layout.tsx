import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthBackdrop } from "@/components/auth/auth-backdrop";

export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center px-4 py-12">
      <AuthBackdrop />

      <Link
        href="/"
        className="fixed top-5 left-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-zinc-600 backdrop-blur-md transition hover:bg-white hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Home
      </Link>

      <main className="relative z-10 flex w-full justify-center">
        {children}
      </main>
    </div>
  );
}
