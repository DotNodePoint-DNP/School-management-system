import type { Metadata } from "next";
import { Suspense } from "react";
import { getApiBaseUrl } from "@/lib/api/client";
import { LoginIdentity } from "@/modules/auth/components/LoginIdentity";
import { fallbackName, getProfile } from "@/modules/website/services/website";
import { PortalInstall } from "@/components/PortalInstall";
import { RoleLogin } from "@/modules/auth/components/RoleLogin";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Pathivara Portal" },
  icons: { apple: "/icons/portal-180.png" },
  title: "Sign in | Pathivara vidhya mandir",
  description: "Sign in to the Pathivara vidhya mandir school portal.",
};

async function SchoolIdentity() {
  const profile = await getProfile();
  return <LoginIdentity name={profile?.nameEn || fallbackName} localName={profile?.nameNp} logo={profile?.hasLogo ? getApiBaseUrl() + "/website/profile/logo" : undefined} />;
}

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const checking = (await searchParams)["install-check"] === "1";
  return (
    <>
      <PortalInstall checking={checking} />
      <RoleLogin identity={
        <Suspense fallback={<LoginIdentity name={fallbackName} />}>
          <SchoolIdentity />
        </Suspense>
      } />
    </>
  );
}
