"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAdminLoggedIn } from "@/lib/admin-auth";

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.replace("/admin/login");
    }
  }, [router]);

  if (!isAdminLoggedIn()) {
    return (
      <p className="py-20 text-center text-sm text-muted-foreground">验证登录状态...</p>
    );
  }

  return <>{children}</>;
}
