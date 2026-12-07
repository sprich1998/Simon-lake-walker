import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-6">
      <SiteHeader />
      <div className="flex-1 pb-20">{children}</div>
    </div>
  );
}
