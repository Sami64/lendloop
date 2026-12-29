import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
const clerkSecretKey = process.env.CLERK_SECRET_KEY;

if (clerkPublishableKey && !clerkPublishableKey.startsWith('pk_')) {
  throw new Error('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is set but is not a Clerk publishable key');
}

const clerkConfigured = Boolean(clerkPublishableKey && clerkSecretKey);

const proxy = clerkConfigured
  ? clerkMiddleware()
  : function passThrough() {
      return NextResponse.next();
    };

export default proxy;

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
    '/__clerk/(.*)',
  ],
};
