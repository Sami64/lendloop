import { describe, expect, it } from 'vitest';
import {
  canActAsBorrower,
  canActAsLender,
  canDeleteTool,
  canEditTool,
  canManageTrustedLender,
  canRequestBorrow,
  canViewAllLoans,
  canViewLoan,
} from '../convex/accessPolicy';

const owner = { userId: 'owner', role: 'user' as const };
const borrower = { userId: 'borrower', role: 'user' as const };
const stranger = { userId: 'stranger', role: 'user' as const };
const admin = { userId: 'admin', role: 'admin' as const };

describe('RBAC helpers', () => {
  it('lets owners and admins edit or delete a listing', () => {
    expect(canEditTool(owner, 'owner')).toBe(true);
    expect(canEditTool(stranger, 'owner')).toBe(false);
    expect(canDeleteTool(admin, 'owner')).toBe(true);
    expect(canDeleteTool(stranger, 'owner')).toBe(false);
  });

  it('restricts loan actions to the borrower, lender, or admin', () => {
    expect(canActAsBorrower(borrower, 'borrower')).toBe(true);
    expect(canActAsBorrower(stranger, 'borrower')).toBe(false);
    expect(canActAsLender(owner, 'owner')).toBe(true);
    expect(canActAsLender(admin, 'owner')).toBe(true);
    expect(canActAsLender(borrower, 'owner')).toBe(false);
    expect(canViewLoan(borrower, 'borrower', 'owner')).toBe(true);
    expect(canViewLoan(stranger, 'borrower', 'owner')).toBe(false);
  });

  it('reserves all-loans and trusted-lender controls for admins', () => {
    expect(canViewAllLoans(admin)).toBe(true);
    expect(canViewAllLoans(owner)).toBe(false);
    expect(canManageTrustedLender(admin)).toBe(true);
    expect(canManageTrustedLender(owner)).toBe(false);
  });

  it('blocks borrowing your own tool', () => {
    expect(canRequestBorrow(owner, 'owner')).toBe(false);
    expect(canRequestBorrow(borrower, 'owner')).toBe(true);
  });
});
