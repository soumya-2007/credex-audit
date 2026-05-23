import { supabase } from '@/lib/supabase';
import { mockAudits } from '@/lib/mockDb';
import AuditResultsClient from '@/components/AuditResultsClient';

async function getAuditData(id) {
  let auditData = null;

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('audits')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) {
        auditData = data;
      }
    } catch (e) {
      console.error('Failed to fetch from Supabase:', e);
    }
  }

  if (!auditData) {
    auditData = mockAudits.get(id) || null;
  }

  return auditData;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const auditData = await getAuditData(id);

  if (!auditData) {
    return {
      title: "Audit Report Not Found | Credex",
      description: "The requested spend audit report could not be found or has expired."
    };
  }

  const results = auditData.audit_results || auditData.auditResults;
  const monthlySavings = results?.totalMonthlySavings || 0;
  const annualSavings = results?.totalAnnualSavings || 0;

  if (monthlySavings > 0) {
    return {
      title: `Saved $${monthlySavings.toLocaleString()}/mo on AI Spend | Credex`,
      description: `Credex AI Spend Audit identified $${annualSavings.toLocaleString()}/year in potential savings on ChatGPT, Claude, Cursor, and API keys. View report.`,
      openGraph: {
        title: `Saved $${monthlySavings.toLocaleString()}/mo on AI Spend | Credex`,
        description: `Credex AI Spend Audit identified $${annualSavings.toLocaleString()}/year in potential savings on ChatGPT, Claude, Cursor, and API keys.`,
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: `Saved $${monthlySavings.toLocaleString()}/mo on AI Spend | Credex`,
        description: `Credex AI Spend Audit identified $${annualSavings.toLocaleString()}/year in potential savings on ChatGPT, Claude, Cursor, and API keys.`,
      }
    };
  }

  return {
    title: "AI Spend Audit Report | Credex",
    description: "AI Stack Spend Audit report. View optimization details.",
  };
}

export default async function Page({ params }) {
  const { id } = await params;
  const initialData = await getAuditData(id);

  // Cast keys from snake_case database schema to camelCase expected by client component if needed
  let formattedData = null;
  if (initialData) {
    formattedData = {
      id: initialData.id,
      teamSize: initialData.team_size ?? initialData.teamSize,
      primaryUseCase: initialData.primary_use_case ?? initialData.primaryUseCase,
      formInput: initialData.form_input ?? initialData.formInput,
      auditResults: initialData.audit_results ?? initialData.auditResults,
      summary: initialData.summary,
      emailCaptured: initialData.email_captured ?? initialData.emailCaptured,
      createdAt: initialData.created_at ?? initialData.createdAt
    };
  }

  return <AuditResultsClient id={id} initialData={formattedData} />;
}
