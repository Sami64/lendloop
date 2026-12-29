function readOptionalEnv(name: string, value: string | undefined): string | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }
  return value.trim();
}

export function readClerkPublishableKey(): string | undefined {
  const value = readOptionalEnv(
    'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  );
  if (value === undefined) {
    return undefined;
  }
  if (!value.startsWith('pk_')) {
    throw new Error('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is set but is not a Clerk publishable key');
  }
  return value;
}

export function readConvexUrl(): string | undefined {
  const value = readOptionalEnv('NEXT_PUBLIC_CONVEX_URL', process.env.NEXT_PUBLIC_CONVEX_URL);
  if (value === undefined) {
    return undefined;
  }
  if (!value.startsWith('http://') && !value.startsWith('https://')) {
    throw new Error('NEXT_PUBLIC_CONVEX_URL is set but is not an http(s) URL');
  }
  return value;
}

export function isClerkConfigured(): boolean {
  return readClerkPublishableKey() !== undefined;
}

export function isConvexConfigured(): boolean {
  return readConvexUrl() !== undefined;
}

export function requireConvexUrl(): string {
  const url = readConvexUrl();
  if (url === undefined) {
    throw new Error('NEXT_PUBLIC_CONVEX_URL is required to create a Convex client');
  }
  return url;
}
