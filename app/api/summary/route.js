import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { supabase } from '@/lib/supabase';
import { mockAudits } from '@/lib/mockDb';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function POST(request) {
  try {
    const body = await request.json();
    const { auditId } = body;

    if (!auditId) {
      return NextResponse.json({ error: 'Missing audit ID' }, { status: 400 });
    }

    // Retrieve the audit
    let auditData = null;
    if (supabase) {
      const { data, error } = await supabase
        .from('audits')
        .select('*')
        .eq('id', auditId)
        .single();
      if (!error) auditData = data;
    }
    if (!auditData) {
      auditData = mockAudits.get(auditId);
    }

    if (!auditData) {
      return NextResponse.json({ error: 'Audit not found' }, { status: 404 });
    }

    const { team_size, primary_use_case, audit_results } = auditData;
    const { totalCurrentMonthlySpend, totalMonthlySavings, recommendations } = audit_results;

    let summaryText = '';

    if (openai && totalMonthlySavings > 0) {
      try {
        const prompt = `You are an AI infrastructure cost consultant.
Analyze the following AI spend audit results:
- Team size: ${team_size}
- Primary use case: ${primary_use_case}
- Current monthly spend: $${totalCurrentMonthlySpend}
- Potential monthly savings: $${totalMonthlySavings}
- Recommendations: ${JSON.stringify(recommendations.map(r => ({ tool: r.toolName, current: r.currentSetup, rec: r.recommendation, savings: r.monthlySavings, reason: r.reason })))}

Provide a concise, professional summary of the audit (maximum 100 words).
Focus on actionable advice and identify where the biggest waste lies (e.g. seat downgrades, redundant tools, API limits).
Be direct, and make it sound like a premium startup consultant report. Do not use bullet points. Keep it to 1-2 short paragraphs.`;

        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 150,
          temperature: 0.7,
        });

        summaryText = completion.choices[0]?.message?.content?.trim();
      } catch (err) {
        console.error('OpenAI API call failed, using fallback summary:', err);
      }
    }

    // Fallback template summaries based on the severity of the savings
    if (!summaryText) {
      if (totalMonthlySavings > 0) {
        const primaryReasons = recommendations.map(r => r.toolName).join(', ');
        summaryText = `Our audit of your AI stack indicates a potential monthly savings of $${totalMonthlySavings.toLocaleString()}. The primary cost drivers and optimization opportunities are in ${primaryReasons}. Standardizing on a single coding companion (like Cursor) and adjusting team seats (such as Claude or ChatGPT Team limits) can immediately reduce licensing fees. We recommend implementing these downgrades and setting API spending thresholds to secure your margins.`;
      } else {
        summaryText = `Great job! Your AI tools stack is highly optimized for your current team size of ${team_size}. We found no active double-billing or seat inflation in your primary stack. To keep costs low, set up monthly alerts on API platforms and continue review cycles as you scale.`;
      }
    }

    // Save summary back to database
    if (supabase) {
      const { error } = await supabase
        .from('audits')
        .update({ summary: summaryText })
        .eq('id', auditId);
      if (error) console.error('Supabase error saving summary:', error);
    } else {
      const cached = mockAudits.get(auditId);
      if (cached) {
        cached.summary = summaryText;
        mockAudits.set(auditId, cached);
      }
    }

    return NextResponse.json({ summary: summaryText });
  } catch (error) {
    console.error('API Summary Route Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
