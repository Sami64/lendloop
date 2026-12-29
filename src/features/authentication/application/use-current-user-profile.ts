'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';

export function useCurrentUserProfile() {
  const ensureCurrentUser = useMutation(api.users.ensureCurrentUser);
  const profile = useQuery(api.users.me);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void ensureCurrentUser().catch((caught: unknown) => {
      setError(caught instanceof Error ? caught.message : 'Could not create user profile');
    });
  }, [ensureCurrentUser]);

  return { profile, error, setError };
}
