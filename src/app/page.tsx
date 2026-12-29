import { isClerkConfigured, isConvexConfigured, SiteHeader } from '@/features/authentication';
import { PublicToolBoard } from '@/features/tool';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <PublicToolBoard
        convexConfigured={isConvexConfigured()}
        clerkConfigured={isClerkConfigured()}
      />
    </>
  );
}
