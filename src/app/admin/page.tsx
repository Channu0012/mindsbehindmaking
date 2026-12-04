import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAdminAuthConfig, isAdminAuthenticated } from "@/lib/admin-auth";
import { getStorageStatus, readCmsData } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Vault",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function AdminPage() {
  const authConfig = getAdminAuthConfig();
  const authenticated = await isAdminAuthenticated();
  const initialData = authenticated ? await readCmsData() : null;
  const initialStorage = authenticated ? getStorageStatus() : null;

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      authConfigured={authConfig.configured}
      isDevFallback={authConfig.isDevFallback}
      initialData={initialData}
      initialStorage={initialStorage}
    />
  );
}
