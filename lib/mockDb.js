// In-memory cache for demo fallback when Supabase is not connected
if (!global._auditMockDb) {
  global._auditMockDb = new Map();
}
if (!global._leadMockDb) {
  global._leadMockDb = [];
}

export const mockAudits = global._auditMockDb;
export const mockLeads = global._leadMockDb;
