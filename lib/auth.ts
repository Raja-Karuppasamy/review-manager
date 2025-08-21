import { auth as clerkAuth } from '@clerk/nextjs/server';

export function auth() {
  const { userId, sessionId, getOrgId } = clerkAuth();
  // Implement orgId retrieval logic if different, e.g. from session metadata  
  return { userId, sessionId, orgId: getOrgId ? getOrgId() : undefined };
}
