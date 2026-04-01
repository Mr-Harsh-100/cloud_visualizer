import type { ExpandResponse, StackResponse } from '../types';
import { MOCK_EXPAND_REGISTRY, MOCK_STACK_RESPONSE } from '../data/mockData';
import { axiosGet } from './apiClient';
import { apiUrls } from './apiUrls';

// ─── Config ───────────────────────────────────────────────────────────────────

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'; // default to mock

// ─── Simulated network delay ──────────────────────────────────────────────────

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ─── fetchStack ───────────────────────────────────────────────────────────────

/**
 * Fetches all resources and relationships for a given CloudFormation stack.
 * Uses mock data unless VITE_USE_MOCK=false is set.
 */
export async function fetchStack(stackName: string): Promise<StackResponse> {
  if (USE_MOCK) {
    await delay(700); // simulate network
    return { ...MOCK_STACK_RESPONSE, stackName };
  }
  
  // Example of using apiUrls and axiosGet with custom config
  const url = `${apiUrls.stackDetails}/${stackName}`;
  const response = await axiosGet<StackResponse>(url, {
    validateStatus: (status) => status < 500, // custom validation example
  });
  
  return response.data;
}

// ─── expandNode ───────────────────────────────────────────────────────────────

/**
 * Fetches downstream consumers/dependencies for an expandable node (e.g. SNS topic).
 */
export async function expandNode(
  nodeId: string,
  _nodeType: string
): Promise<ExpandResponse> {
  if (USE_MOCK) {
    await delay(500);
    const result = MOCK_EXPAND_REGISTRY[nodeId];
    if (!result) return { nodes: [], edges: [] };
    return result;
  }
  
  const url = `${apiUrls.expandNode}/${nodeId}/expand`;
  const response = await axiosGet<ExpandResponse>(url);
  return response.data;
}

