'use client';

import { useMemo, useState } from 'react';
import { AdminPanel } from '@/features/admin';
import { IncomingLoanRequests, MyLoanRequests } from '@/features/loan';
import { OwnedToolListings, SignedInToolCatalog } from '@/features/tool';
import { useCurrentUserProfile } from '../application/use-current-user-profile';
import { SessionGate } from './session-gate';

type WorkspaceTab = 'all' | 'listings' | 'requests' | 'incoming' | 'admin';

export function SignedInWorkspace() {
  return (
    <SessionGate>
      <SignedInWorkspaceContent />
    </SessionGate>
  );
}

function SignedInWorkspaceContent() {
  const { profile, error, setError } = useCurrentUserProfile();
  const [tab, setTab] = useState<WorkspaceTab>('all');

  const tabs = useMemo(() => {
    const items: Array<{ id: WorkspaceTab; label: string }> = [
      { id: 'all', label: 'All Tools' },
      { id: 'listings', label: 'My Listings' },
      { id: 'requests', label: 'My Requests' },
      { id: 'incoming', label: 'Incoming Requests' },
    ];
    if (profile?.role === 'admin') {
      items.push({ id: 'admin', label: 'Admin' });
    }
    return items;
  }, [profile?.role]);

  if (profile === undefined) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10 text-sm text-[var(--muted)]">
        Loading your profile…
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          {profile === null ? 'Dashboard' : `Hello, ${profile.displayName}`}
        </h1>
        <p className="text-sm text-[var(--muted)]">
          List tools, request loans, and keep track of automation activity.
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-[var(--warn)] bg-[#f8ebe4] px-3 py-2 text-sm text-[var(--warn)]">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              tab === item.id
                ? 'bg-[var(--accent)] text-white'
                : 'border border-[var(--line)] bg-[var(--card)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'all' ? <SignedInToolCatalog onError={setError} /> : null}
      {tab === 'listings' ? <OwnedToolListings onError={setError} /> : null}
      {tab === 'requests' ? <MyLoanRequests /> : null}
      {tab === 'incoming' ? <IncomingLoanRequests onError={setError} /> : null}
      {tab === 'admin' ? (
        <AdminPanel isAdmin={profile?.role === 'admin'} onError={setError} />
      ) : null}
    </main>
  );
}
