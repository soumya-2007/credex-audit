import { NextResponse } from 'next/server';
import { runAudit } from '@/lib/auditEngine';
import { supabase } from '@/lib/supabase';
import { mockAudits } from '@/lib/mockDb';

export async function POST(request) {
  try {
    const body = await request.json();
    const { formInput, honeypot } = body;

    // Honeypot check for spam protection
    if (honeypot) {
      return NextResponse.json({ error: 'Spam detected' }, { status: 400 });
    }

    if (!formInput) {
      return NextResponse.json({ error: 'Missing formInput' }, { status: 400 });
    }

    const auditResults = runAudit(formInput);
    let id;

    if (supabase) {
      const { data, error } = await supabase
        .from('audits')
        .insert({
          team_size: formInput.teamSize,
          primary_use_case: formInput.primaryUseCase,
          form_input: formInput,
          audit_results: auditResults,
          email_captured: false
        })
        .select('id')
        .single();

      if (error) {
        console.error('Supabase error inserting audit:', error);
        id = crypto.randomUUID();
        mockAudits.set(id, {
          id,
          team_size: formInput.teamSize,
          primary_use_case: formInput.primaryUseCase,
          form_input: formInput,
          audit_results: auditResults,
          email_captured: false,
          created_at: new Date().toISOString()
        });
      } else {
        id = data.id;
      }
    } else {
      id = crypto.randomUUID();
      mockAudits.set(id, {
        id,
        team_size: formInput.teamSize,
        primary_use_case: formInput.primaryUseCase,
        form_input: formInput,
        audit_results: auditResults,
        email_captured: false,
        created_at: new Date().toISOString()
      });
    }

    return NextResponse.json({ id, auditResults });
  } catch (error) {
    console.error('API Audit POST Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing audit ID' }, { status: 400 });
    }

    let auditData = null;

    if (supabase) {
      const { data, error } = await supabase
        .from('audits')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Supabase error fetching audit:', error);
      } else {
        auditData = data;
      }
    }

    // Try in-memory fallback
    if (!auditData) {
      const fallback = mockAudits.get(id);
      if (fallback) {
        auditData = fallback;
      }
    }

    if (!auditData) {
      return NextResponse.json({ error: 'Audit not found' }, { status: 404 });
    }

    // Explicitly do not return any email/lead capture details for public view
    return NextResponse.json({
      id: auditData.id,
      teamSize: auditData.team_size || auditData.teamSize,
      primaryUseCase: auditData.primary_use_case || auditData.primaryUseCase,
      formInput: auditData.form_input || auditData.formInput,
      auditResults: auditData.audit_results || auditData.auditResults,
      summary: auditData.summary,
      emailCaptured: auditData.email_captured || auditData.emailCaptured,
      createdAt: auditData.created_at || auditData.createdAt
    });
  } catch (error) {
    console.error('API Audit GET Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
