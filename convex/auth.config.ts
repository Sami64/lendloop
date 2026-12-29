import type { AuthConfig } from 'convex/server';

function readClerkIssuerDomain(): string {
  const issuerDomain = process.env.CLERK_JWT_ISSUER_DOMAIN ?? process.env.CLERK_FRONTEND_API_URL;
  if (!issuerDomain) {
    throw new Error(
      'Set CLERK_JWT_ISSUER_DOMAIN or CLERK_FRONTEND_API_URL on the Convex deployment before enabling Clerk auth.',
    );
  }
  return issuerDomain;
}

export default {
  providers: [
    {
      domain: readClerkIssuerDomain(),
      applicationID: 'convex',
    },
  ],
} satisfies AuthConfig;
