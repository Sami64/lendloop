'use client';

import { useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { AdminPanel } from '@/features/admin';
import { IncomingLoanRequests, MyLoanRequests } from '@/features/loan';
import { OwnedToolListings, SignedInToolCatalog } from '@/features/tool';
import { useCurrentUserProfile } from '../application/use-current-user-profile';
import { parseWorkspaceTab, type WorkspaceTab } from '../domain/workspace-tab';
import { SessionGate } from './session-gate';
import { WorkspaceToast, type WorkspaceNotice } from './workspace-toast';

export function SignedInWorkspace() {
  return (
    <SessionGate>
      <SignedInWorkspaceContent />
    </SessionGate>
  );
}

function SignedInWorkspaceContent() {
  const { profile, error, setError } = useCurrentUserProfile();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = parseWorkspaceTab(searchParams.get('tab') ?? undefined);
  const [notice, setNotice] = useState<WorkspaceNotice | null>(null);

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

  function openTab(next: WorkspaceTab) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'all') {
      params.delete('tab');
    } else {
      params.set('tab', next);
    }
    const query = params.toString();
    router.replace(query === '' ? pathname : `${pathname}?${query}`);
  }

  function showNotice(next: WorkspaceNotice) {
    setError(null);
    setNotice(next);
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 text-sm text-[var(--muted)]">
        Loading your profile
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10">
      <div className="max-w-3xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {profile === null ? 'Tool Board' : `Hello, ${profile.displayName}`}
        </h1>
        <p className="mt-3 text-base text-[var(--muted)]">
          Browse tools from neighbors, send a dated borrow request, and follow each loan through
          return.
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-[var(--warn)] bg-[var(--warn-wash)] px-4 py-3 text-sm text-[var(--warn)]"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => openTab(item.id)}
            className={`rounded-full px-4 py-2 text-sm ${
              tab === item.id
                ? 'bg-[var(--accent)] text-white'
                : 'border border-[var(--line)] bg-[var(--card)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'all' ? (
        <SignedInToolCatalog
          onError={setError}
          onNotice={showNotice}
          onOpenRequests={() => openTab('requests')}
          onOpenListings={() => openTab('listings')}
        />
      ) : null}
      {tab === 'listings' ? <OwnedToolListings onError={setError} onNotice={showNotice} /> : null}
      {tab === 'requests' ? <MyLoanRequests /> : null}
      {tab === 'incoming' ? (
        <IncomingLoanRequests onError={setError} onNotice={showNotice} />
      ) : null}
      {tab === 'admin' ? (
        <AdminPanel isAdmin={profile?.role === 'admin'} onError={setError} onNotice={showNotice} />
      ) : null}

      {notice !== null ? (
        <WorkspaceToast notice={notice} onDismiss={() => setNotice(null)} />
      ) : null}
    </div>
  );
}
