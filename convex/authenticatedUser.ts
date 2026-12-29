import type { Doc } from './_generated/dataModel';
import type { MutationCtx, QueryCtx } from './_generated/server';
import type { Actor } from './accessPolicy';

type AuthCtx = QueryCtx | MutationCtx;

export async function requireCurrentUser(ctx: AuthCtx): Promise<Doc<'users'>> {
  const identity = await ctx.auth.getUserIdentity();
  if (identity === null) {
    throw new Error('Not authenticated');
  }

  const user = await ctx.db
    .query('users')
    .withIndex('by_clerk_user_id', (q) => q.eq('clerkUserId', identity.subject))
    .unique();

  if (user === null) {
    throw new Error('User record not found. Call users.ensureCurrentUser first.');
  }

  return user;
}

export async function requireAdmin(ctx: AuthCtx): Promise<Doc<'users'>> {
  const user = await requireCurrentUser(ctx);
  if (user.role !== 'admin') {
    throw new Error('Admin access required');
  }
  return user;
}

export function toActor(user: Doc<'users'>): Actor {
  return { userId: user._id, role: user.role };
}
