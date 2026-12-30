import { isClerkConfigured, isConvexConfigured, SiteHeader } from '@/features/authentication';
import { PublicToolBoard } from '@/features/tool';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="w-full max-w-full overflow-x-hidden">
        <PublicToolBoard
          convexConfigured={isConvexConfigured()}
          clerkConfigured={isClerkConfigured()}
        />
      </main>
    </>
  );
}
