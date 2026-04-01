// API Endpoints Registry

export const apiUrls = {
  stackDetails: '/stacks',
  expandNode: '/nodes',
} as const;

export type ApiUrlKeys = keyof typeof apiUrls;
