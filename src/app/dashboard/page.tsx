import { SignedInWorkspace, SiteHeader } from '@/features/authentication';

export default function DashboardPage() {
  return (
    <>
      <SiteHeader signedInHref="/dashboard" />
      <main className="w-full max-w-full overflow-x-hidden">
        <SignedInWorkspace />
      </main>
    </>
  );
}
