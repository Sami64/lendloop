/**
 * Server-side authorization helpers for LendLoop.
 * Convex queries and mutations call these after resolving the Clerk identity
 * and the caller's Convex user record. The UI never grants privileges on its own.
 */

export type UserRole = 'user' | 'admin';

export type Actor = {
  userId: string;
  role: UserRole;
};

/**
 * Regular users may edit only their own listings. Admins may edit any listing.
 */
export function canEditTool(actor: Actor, ownerId: string): boolean {
  return actor.role === 'admin' || actor.userId === ownerId;
}

/**
 * Regular users may delete only their own listings. Admins may remove any listing.
 */
export function canDeleteTool(actor: Actor, ownerId: string): boolean {
  return actor.role === 'admin' || actor.userId === ownerId;
}

/**
 * A borrower may view and manage only requests they created.
 */
export function canActAsBorrower(actor: Actor, borrowerId: string): boolean {
  return actor.userId === borrowerId;
}

/**
 * A lender may approve, decline, or mark returned only on loans for tools they own.
 * Admins may also act on any loan.
 */
export function canActAsLender(actor: Actor, ownerId: string): boolean {
  return actor.role === 'admin' || actor.userId === ownerId;
}

/**
 * Loan participants and admins may read a loan's details and automation activity.
 */
export function canViewLoan(actor: Actor, borrowerId: string, ownerId: string): boolean {
  return actor.role === 'admin' || actor.userId === borrowerId || actor.userId === ownerId;
}

/**
 * Only admins may open the all-loans view.
 */
export function canViewAllLoans(actor: Actor): boolean {
  return actor.role === 'admin';
}

/**
 * Only admins may mark or unmark a lender as trusted.
 */
export function canManageTrustedLender(actor: Actor): boolean {
  return actor.role === 'admin';
}

/**
 * Users cannot borrow a tool they listed.
 */
export function canRequestBorrow(actor: Actor, ownerId: string): boolean {
  return actor.userId !== ownerId;
}
