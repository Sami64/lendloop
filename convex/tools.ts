import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import { requireCurrentUser, toActor } from './authenticatedUser';
import { canDeleteTool, canEditTool } from './accessPolicy';
import { isIsoDate, isToolAvailableOnDate } from './loanCalendar';
import { assertToolFields } from './toolListingFields';
import type { Doc, Id } from './_generated/dataModel';
import type { QueryCtx } from './_generated/server';

async function approvedLoansForTool(ctx: QueryCtx, toolId: Id<'tools'>) {
  return await ctx.db
    .query('loans')
    .withIndex('by_tool_and_status', (q) => q.eq('toolId', toolId).eq('status', 'approved'))
    .take(100);
}

/**
 * Public, unauthenticated catalog.
 * Strict projection: only tool name and category. No owner, description, or loan data.
 */
export const listAvailablePublic = query({
  args: { today: v.string() },
  returns: v.array(
    v.object({
      name: v.string(),
      category: v.string(),
    }),
  ),
  handler: async (ctx, args) => {
    if (!isIsoDate(args.today)) {
      throw new Error('today must be YYYY-MM-DD');
    }
    const today = args.today;
    const tools = await ctx.db.query('tools').take(200);
    const available: Array<{ name: string; category: string }> = [];

    for (const tool of tools) {
      const approved = await approvedLoansForTool(ctx, tool._id);
      if (isToolAvailableOnDate(approved, today)) {
        available.push({ name: tool.name, category: tool.category });
      }
    }

    return available.sort((a, b) => a.name.localeCompare(b.name));
  },
});

const signedInTool = v.object({
  _id: v.id('tools'),
  name: v.string(),
  category: v.string(),
  condition: v.string(),
  description: v.string(),
  available: v.boolean(),
  isOwner: v.boolean(),
  ownerDisplayName: v.string(),
  ownerIsTrustedLender: v.boolean(),
});

async function projectSignedInTool(
  ctx: QueryCtx,
  tool: Doc<'tools'>,
  viewerId: Id<'users'>,
  today: string,
) {
  const owner = await ctx.db.get('users', tool.ownerId);
  const approved = await approvedLoansForTool(ctx, tool._id);
  return {
    _id: tool._id,
    name: tool.name,
    category: tool.category,
    condition: tool.condition,
    description: tool.description,
    available: isToolAvailableOnDate(approved, today),
    isOwner: tool.ownerId === viewerId,
    ownerDisplayName: owner?.displayName ?? 'Neighbor',
    ownerIsTrustedLender: owner?.isTrustedLender ?? false,
  };
}

/**
 * Signed-in catalog with availability, optional category filter, and trusted-lender badge data.
 */
export const listAll = query({
  args: {
    today: v.string(),
    category: v.optional(v.string()),
    availableOnly: v.optional(v.boolean()),
  },
  returns: v.array(signedInTool),
  handler: async (ctx, args) => {
    if (!isIsoDate(args.today)) {
      throw new Error('today must be YYYY-MM-DD');
    }
    const viewer = await requireCurrentUser(ctx);
    const today = args.today;
    const category = args.category?.trim();
    const tools = category
      ? await ctx.db
          .query('tools')
          .withIndex('by_category', (q) => q.eq('category', category))
          .take(200)
      : await ctx.db.query('tools').take(200);

    const projected = [];
    for (const tool of tools) {
      const row = await projectSignedInTool(ctx, tool, viewer._id, today);
      if (args.availableOnly && !row.available) {
        continue;
      }
      projected.push(row);
    }

    return projected.sort((a, b) => a.name.localeCompare(b.name));
  },
});

/**
 * Distinct categories for the signed-in filter control.
 */
export const listCategories = query({
  args: {},
  returns: v.array(v.string()),
  handler: async (ctx) => {
    await requireCurrentUser(ctx);
    const tools = await ctx.db.query('tools').take(200);
    return [...new Set(tools.map((tool) => tool.category))].sort();
  },
});

/**
 * Listings owned by the signed-in user.
 */
export const listMine = query({
  args: { today: v.string() },
  returns: v.array(signedInTool),
  handler: async (ctx, args) => {
    if (!isIsoDate(args.today)) {
      throw new Error('today must be YYYY-MM-DD');
    }
    const viewer = await requireCurrentUser(ctx);
    const today = args.today;
    const tools = await ctx.db
      .query('tools')
      .withIndex('by_owner', (q) => q.eq('ownerId', viewer._id))
      .take(200);

    const projected = [];
    for (const tool of tools) {
      projected.push(await projectSignedInTool(ctx, tool, viewer._id, today));
    }
    return projected.sort((a, b) => a.name.localeCompare(b.name));
  },
});

/**
 * Create a listing owned by the signed-in user.
 */
export const create = mutation({
  args: {
    name: v.string(),
    category: v.string(),
    condition: v.string(),
    description: v.string(),
  },
  returns: v.id('tools'),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    assertToolFields(args.name, args.category, args.condition, args.description);
    return await ctx.db.insert('tools', {
      ownerId: user._id,
      name: args.name.trim(),
      category: args.category.trim(),
      condition: args.condition,
      description: args.description.trim(),
    });
  },
});

/**
 * Update a listing. Owners may edit their own tools; admins may edit any tool.
 */
export const update = mutation({
  args: {
    toolId: v.id('tools'),
    name: v.string(),
    category: v.string(),
    condition: v.string(),
    description: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const tool = await ctx.db.get('tools', args.toolId);
    if (tool === null) {
      throw new Error('Tool not found');
    }
    if (!canEditTool(toActor(user), tool.ownerId)) {
      throw new Error('You can only edit your own listings');
    }
    assertToolFields(args.name, args.category, args.condition, args.description);
    await ctx.db.patch('tools', args.toolId, {
      name: args.name.trim(),
      category: args.category.trim(),
      condition: args.condition,
      description: args.description.trim(),
    });
    return null;
  },
});

/**
 * Delete a listing. Owners may delete their own tools; admins may remove any listing.
 * Tools with pending or approved loans cannot be deleted.
 */
export const remove = mutation({
  args: { toolId: v.id('tools') },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const tool = await ctx.db.get('tools', args.toolId);
    if (tool === null) {
      throw new Error('Tool not found');
    }
    if (!canDeleteTool(toActor(user), tool.ownerId)) {
      throw new Error('You can only delete your own listings');
    }

    const loans = await ctx.db
      .query('loans')
      .withIndex('by_tool', (q) => q.eq('toolId', args.toolId))
      .take(200);
    const blocking = loans.some((loan) => loan.status === 'pending' || loan.status === 'approved');
    if (blocking) {
      throw new Error('Cannot delete a tool with pending or active loans');
    }

    await ctx.db.delete('tools', args.toolId);
    return null;
  },
});
