"use client";

import AuthGuard from "@/components/layout/AuthGuard";
import StudentLayout from "@/components/layout/StudentLayout";

export default function StudentGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <StudentLayout>{children}</StudentLayout>
    </AuthGuard>
  );
}
