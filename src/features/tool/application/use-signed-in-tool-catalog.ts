'use client';

import { useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { parseBorrowRequest } from '@/features/loan';
import { utcToday } from '@/features/loan';

export function useSignedInToolCatalog() {
  const today = utcToday();
  const [category, setCategory] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const categories = useQuery(api.tools.listCategories);
  const tools = useQuery(api.tools.listAll, {
    today,
    category: category || undefined,
    availableOnly,
  });
  const requestBorrow = useMutation(api.loans.requestBorrow);

  async function submitBorrowRequest(
    toolId: Id<'tools'>,
    startDate: string,
    endDate: string,
  ): Promise<void> {
    const request = parseBorrowRequest({ startDate, endDate });
    await requestBorrow({
      toolId,
      startDate: request.startDate,
      endDate: request.endDate,
    });
  }

  return {
    category,
    setCategory,
    availableOnly,
    setAvailableOnly,
    categories,
    tools,
    submitBorrowRequest,
  };
}
