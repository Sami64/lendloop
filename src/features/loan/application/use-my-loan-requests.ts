'use client';

import { useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import { utcToday } from '../domain/utc-today';

export function useMyLoanRequests() {
  return useQuery(api.loans.listMine, { today: utcToday() });
}
