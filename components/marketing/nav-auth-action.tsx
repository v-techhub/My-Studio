import Link from "next/link";
import { getCurrentUser, getUserWorkspace } from "@/lib/dal/auth";

export function DefaultNavAuthCta() {
  return (
    <Link
      href="/login"
      className="hidden h-8 items-center justify-center rounded-full bg-blue-600 px-4 text-[13px] font-medium text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25),0_1px_2px_0_rgba(37,99,235,0.35)] transition hover:bg-blue-700 sm:inline-flex"
    >
      Try for free
    </Link>
  );
}

export async function NavAuthAction() {
  const user = await getCurrentUser();

  if (!user) {
    return <DefaultNavAuthCta />;
  }

  const workspace = await getUserWorkspace(user.id);
  const onboardingPending = Boolean(
    (!user.profile || !user.profile.onboarding_completed_at) &&
      (workspace || !user.profile)
  );

  const href = onboardingPending ? "/onboarding" : "/dashboard";
  const label = onboardingPending ? "Onboarding" : "Dashboard";

  const initials = user.fullName
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);

  return (
    <div className="flex items-center gap-1.5">
      <Link
        href={href}
        title={user.email}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-[11px] font-semibold text-foreground shadow-2xs transition hover:border-blue-500/50"
      >
        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatarUrl}
            alt={user.fullName}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{initials || "MS"}</span>
        )}
      </Link>

      <Link
        href={href}
        className="inline-flex h-8 items-center justify-center rounded-full bg-blue-600 px-3.5 text-[13px] font-medium text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25),0_1px_2px_0_rgba(37,99,235,0.35)] transition hover:bg-blue-700"
      >
        {label}
      </Link>
    </div>
  );
}
