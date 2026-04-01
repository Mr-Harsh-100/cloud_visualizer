// API Endpoints Registry

export const apiUrls = {
  stackDetails: '/cloudformation/stacks',
  expandNode: '/nodes',
} as const;

export type ApiUrlKeys = keyof typeof apiUrls;
