import { SignedInWorkspace, SiteHeader } from '@/features/authentication';

export default function DashboardPage() {
  return (
    <>
      <SiteHeader signedInHref="/dashboard" />
      <SignedInWorkspace />
    </>
  );
}
