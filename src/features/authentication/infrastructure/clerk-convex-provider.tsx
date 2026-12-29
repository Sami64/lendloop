'use client';

import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';
import { useAuth } from '@clerk/nextjs';
import {
  isClerkConfigured,
  isConvexConfigured,
  requireConvexUrl,
} from '../domain/runtime-configuration';

export function ClerkConvexProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => {
    if (!isConvexConfigured()) {
      return null;
    }
    return new ConvexReactClient(requireConvexUrl());
  }, []);

  if (client === null) {
    return <>{children}</>;
  }

  if (!isClerkConfigured()) {
    return <ConvexProvider client={client}>{children}</ConvexProvider>;
  }

  return (
    <ConvexProviderWithClerk client={client} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  );
}
