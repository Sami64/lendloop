import { defineApp } from 'convex/server';
import { v } from 'convex/values';

const app = defineApp({
  env: {
    CLERK_JWT_ISSUER_DOMAIN: v.optional(v.string()),
    CLERK_FRONTEND_API_URL: v.optional(v.string()),
    N8N_REQUEST_WEBHOOK_URL: v.optional(v.string()),
    CONVEX_TO_N8N_SECRET: v.optional(v.string()),
    N8N_TO_CONVEX_SECRET: v.optional(v.string()),
  },
});

export default app;
