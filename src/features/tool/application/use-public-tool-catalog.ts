'use client';

import { useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import { utcToday } from '@/features/loan';

export function usePublicToolCatalog(convexConfigured: boolean) {
  const tools = useQuery(
    api.tools.listAvailablePublic,
    convexConfigured ? { today: utcToday() } : 'skip',
  );

  return { tools };
}
