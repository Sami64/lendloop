'use client';

import { useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { utcToday } from '@/features/loan';
import { parseToolListingRequest } from '../domain/tool-listing-request';
import type { ToolListingRequest } from '../domain/tool-listing-request';

const emptyListing: ToolListingRequest = {
  name: '',
  category: '',
  condition: 'good',
  description: '',
};

export function useOwnedToolListings() {
  const tools = useQuery(api.tools.listMine, { today: utcToday() });
  const createTool = useMutation(api.tools.create);
  const updateTool = useMutation(api.tools.update);
  const removeTool = useMutation(api.tools.remove);
  const [editingId, setEditingId] = useState<Id<'tools'> | null>(null);
  const [form, setForm] = useState<ToolListingRequest>(emptyListing);

  async function saveListing(input: unknown): Promise<void> {
    const listing = parseToolListingRequest(input);
    if (editingId !== null) {
      await updateTool({ toolId: editingId, ...listing });
    } else {
      await createTool(listing);
    }
    setForm(emptyListing);
    setEditingId(null);
  }

  function startEditing(tool: {
    _id: Id<'tools'>;
    name: string;
    category: string;
    condition: string;
    description: string;
  }): void {
    const listing = parseToolListingRequest({
      name: tool.name,
      category: tool.category,
      condition: tool.condition,
      description: tool.description,
    });
    setEditingId(tool._id);
    setForm(listing);
  }

  function cancelEditing(): void {
    setEditingId(null);
    setForm(emptyListing);
  }

  async function deleteListing(toolId: Id<'tools'>): Promise<void> {
    await removeTool({ toolId });
  }

  return {
    tools,
    editingId,
    form,
    setForm,
    saveListing,
    startEditing,
    cancelEditing,
    deleteListing,
  };
}
