"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/layout/AuthGuard";
import AdminLayout from "@/components/layout/AdminLayout";
import { useAuth } from "@/lib/hooks/useAuth";

function AdminRoleGuard({ children }: { children: React.ReactNode }) {
  const { role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && role !== "admin") {
      router.push("/dashboard");
    }
  }, [role, loading, router]);

  if (loading || role !== "admin") {
    return null;
  }

  return <>{children}</>;
}

export default function AdminGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <AdminRoleGuard>
        <AdminLayout>{children}</AdminLayout>
      </AdminRoleGuard>
    </AuthGuard>
  );
}
