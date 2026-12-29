'use client';

import { useMyLoanRequests } from '../application/use-my-loan-requests';
import { LoanRequestList } from './loan-request-list';

export function MyLoanRequests() {
  const loans = useMyLoanRequests();
  return <LoanRequestList loans={loans} empty="You have not requested any tools yet." />;
}
