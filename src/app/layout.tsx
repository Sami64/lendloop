import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Geist, Geist_Mono, Outfit } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import {
  ClerkConvexProvider,
  isClerkConfigured,
  QueryErrorBoundary,
} from '@/features/authentication';
import './globals.css';

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  display: 'swap',
});

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'LendLoop',
  description: 'A neighborhood board for lending and borrowing tools.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const content = (
    <Suspense fallback={<p className="px-4 py-10 text-sm text-[var(--muted)]">Loading LendLoop</p>}>
      <ClerkConvexProvider>
        <QueryErrorBoundary>{children}</QueryErrorBoundary>
      </ClerkConvexProvider>
    </Suspense>
  );

  return (
    <html
      lang="en"
      className={`${outfit.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {isClerkConfigured() ? <ClerkProvider>{content}</ClerkProvider> : content}
      </body>
    </html>
  );
}
