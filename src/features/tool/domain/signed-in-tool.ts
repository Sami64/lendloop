import type { Id } from '@convex/_generated/dataModel';

export type SignedInTool = {
  readonly _id: Id<'tools'>;
  readonly name: string;
  readonly category: string;
  readonly condition: string;
  readonly description: string;
  readonly available: boolean;
  readonly isOwner: boolean;
  readonly ownerDisplayName: string;
  readonly ownerIsTrustedLender: boolean;
};

export type PublicTool = {
  readonly name: string;
  readonly category: string;
};
