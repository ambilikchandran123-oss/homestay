import type { Metadata } from "next";
import defaultConfig from "../../../data/homestay-config.json";
import type { HomestayConfig } from "@/types/homestay";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Owner Pricing & Settings",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboard initialConfig={defaultConfig as HomestayConfig} />;
}
