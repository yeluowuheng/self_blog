import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "后台管理",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[60vh] bg-white/[0.01]">
      {children}
    </div>
  );
}
