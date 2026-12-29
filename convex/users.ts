import { v } from 'convex/values';
import { mutation, query, internalMutation } from './_generated/server';
import { requireAdmin } from './authenticatedUser';

/**
 * Creates or refreshes the Convex user row for the signed-in Clerk identity.
 * New users always start as role `user` and are not trusted lenders.
 */
export const ensureCurrentUser = mutation({
  args: {},
  returns: v.id('users'),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      throw new Error('Not authenticated');
    }

    const displayName = identity.name?.trim() || identity.nickname?.trim() || 'Neighbor';

    const existing = await ctx.db
      .query('users')
      .withIndex('by_clerk_user_id', (q) => q.eq('clerkUserId', identity.subject))
      .unique();

    if (existing !== null) {
      if (
        existing.displayName !== displayName ||
        existing.tokenIdentifier !== identity.tokenIdentifier
      ) {
        await ctx.db.patch('users', existing._id, {
          displayName,
          tokenIdentifier: identity.tokenIdentifier,
        });
      }
      return existing._id;
    }

    return await ctx.db.insert('users', {
      clerkUserId: identity.subject,
      tokenIdentifier: identity.tokenIdentifier,
      displayName,
      role: 'user',
      isTrustedLender: false,
    });
  },
});

/**
 * Returns the signed-in user's dashboard profile.
 * Email and Clerk identifiers are omitted.
 */
export const me = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id('users'),
      displayName: v.string(),
      role: v.union(v.literal('user'), v.literal('admin')),
      isTrustedLender: v.boolean(),
    }),
  ),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      return null;
    }

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_user_id', (q) => q.eq('clerkUserId', identity.subject))
      .unique();

    if (user === null) {
      return null;
    }

    return {
      _id: user._id,
      displayName: user.displayName,
      role: user.role,
      isTrustedLender: user.isTrustedLender,
    };
  },
});

/**
 * Admin-only list of lenders for trusted-lender management.
 * Returns display name, trusted flag, and user id. No email or Clerk subject.
 */
export const listLenders = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id('users'),
      displayName: v.string(),
      isTrustedLender: v.boolean(),
      role: v.union(v.literal('user'), v.literal('admin')),
    }),
  ),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const users = await ctx.db.query('users').take(200);
    return users.map((user) => ({
      _id: user._id,
      displayName: user.displayName,
      isTrustedLender: user.isTrustedLender,
      role: user.role,
    }));
  },
});

/**
 * Admin-only toggle for the Trusted Lender badge.
 */
export const setTrustedLender = mutation({
  args: {
    userId: v.id('users'),
    isTrustedLender: v.boolean(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const target = await ctx.db.get('users', args.userId);
    if (target === null) {
      throw new Error('User not found');
    }
    await ctx.db.patch('users', args.userId, {
      isTrustedLender: args.isTrustedLender,
    });
    return null;
  },
});

/**
 * Operator-only admin promotion. Run locally with the Convex CLI after the user has signed in once:
 * `npx convex run users:promoteToAdminInternal '{"clerkUserId":"user_..."}'`
 */
export const promoteToAdminInternal = internalMutation({
  args: { clerkUserId: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const target = await ctx.db
      .query('users')
      .withIndex('by_clerk_user_id', (q) => q.eq('clerkUserId', args.clerkUserId))
      .unique();

    if (target === null) {
      throw new Error('User not found. Sign in once before promoting.');
    }

    await ctx.db.patch('users', target._id, { role: 'admin' });
    return null;
  },
});
