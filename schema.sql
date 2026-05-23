-- Create audits table
CREATE TABLE IF NOT EXISTS audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  team_size INTEGER DEFAULT 1 NOT NULL,
  primary_use_case TEXT NOT NULL,
  form_input JSONB NOT NULL,
  audit_results JSONB NOT NULL,
  summary TEXT,
  email_captured BOOLEAN DEFAULT false NOT NULL
);

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  audit_id UUID REFERENCES audits(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  company_name TEXT,
  role TEXT
);

-- Create index on audits for fast lookup
CREATE INDEX IF NOT EXISTS idx_audits_id ON audits(id);

-- Create index on leads linking to audits
CREATE INDEX IF NOT EXISTS idx_leads_audit_id ON leads(audit_id);
