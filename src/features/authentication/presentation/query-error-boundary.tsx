'use client';

import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

type QueryErrorBoundaryProps = {
  readonly children: ReactNode;
};

type QueryErrorBoundaryState = {
  readonly message: string | null;
};

export class QueryErrorBoundary extends Component<
  QueryErrorBoundaryProps,
  QueryErrorBoundaryState
> {
  public constructor(props: QueryErrorBoundaryProps) {
    super(props);
    this.state = { message: null };
  }

  public static getDerivedStateFromError(error: Error): QueryErrorBoundaryState {
    return { message: error.message };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack);
  }

  public render(): ReactNode {
    if (this.state.message !== null) {
      return (
        <main className="mx-auto w-full max-w-5xl px-4 py-10">
          <p className="rounded-2xl border border-[var(--warn)] bg-[#f8ebe4] p-4 text-sm text-[var(--warn)]">
            {this.state.message}
          </p>
        </main>
      );
    }

    return this.props.children;
  }
}
