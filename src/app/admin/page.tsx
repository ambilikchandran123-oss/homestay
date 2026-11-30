import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated, isAdminConfigured } from "@/lib/admin-auth";
import { readHomestayConfig } from "@/lib/config-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Pricing & Settings",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const [authenticated, config] = await Promise.all([
    isAdminAuthenticated(),
    readHomestayConfig(),
  ]);

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialConfig={config}
      adminConfigured={isAdminConfigured()}
    />
  );
}
