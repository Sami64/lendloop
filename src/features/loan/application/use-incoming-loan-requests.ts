'use client';

import { useMutation, useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { utcToday } from '../domain/utc-today';

export function useIncomingLoanRequests() {
  const loans = useQuery(api.loans.listIncoming, { today: utcToday() });
  const approve = useMutation(api.loans.approve);
  const decline = useMutation(api.loans.decline);
  const markReturned = useMutation(api.loans.markReturned);

  async function approveLoan(loanId: Id<'loans'>): Promise<void> {
    await approve({ loanId });
  }

  async function declineLoan(loanId: Id<'loans'>): Promise<void> {
    await decline({ loanId });
  }

  async function markLoanReturned(loanId: Id<'loans'>): Promise<void> {
    await markReturned({ loanId });
  }

  return { loans, approveLoan, declineLoan, markLoanReturned };
}
