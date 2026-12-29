'use client';

import { useMutation, useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { utcToday } from '@/features/loan';

export function useAdminOverview() {
  const today = utcToday();
  const loans = useQuery(api.loans.listAllAdmin, { today });
  const lenders = useQuery(api.users.listLenders);
  const tools = useQuery(api.tools.listAll, { today });
  const setTrusted = useMutation(api.users.setTrustedLender);
  const removeTool = useMutation(api.tools.remove);
  const markReturned = useMutation(api.loans.markReturned);

  async function markLoanReturned(loanId: Id<'loans'>): Promise<void> {
    await markReturned({ loanId });
  }

  async function setTrustedLender(userId: Id<'users'>, isTrustedLender: boolean): Promise<void> {
    await setTrusted({ userId, isTrustedLender });
  }

  async function removeListing(toolId: Id<'tools'>): Promise<void> {
    await removeTool({ toolId });
  }

  return {
    loans,
    lenders,
    tools,
    markLoanReturned,
    setTrustedLender,
    removeListing,
  };
}
