import { NextResponse } from "next/server";
import { getAdminAuthConfig, isAdminAuthenticated } from "@/lib/admin-auth";
import { getStorageStatus } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = getAdminAuthConfig();
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return NextResponse.json(
      {
        authenticated: false,
        configured: config.configured,
        isDevFallback: config.isDevFallback,
      },
      { status: 401 },
    );
  }

  return NextResponse.json({
    authenticated: true,
    configured: config.configured,
    isDevFallback: config.isDevFallback,
    storage: getStorageStatus(),
  });
}
