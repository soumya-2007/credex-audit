'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Share2, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  ChevronRight, 
  ShieldCheck, 
  CheckCircle2, 
  DollarSign,
  TrendingDown,
  Building2,
  Users,
  Percent,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { getVendorIcon } from '@/components/VendorLogos';
import { AI_TOOLS } from '@/lib/pricing';

// Simple Count-up animation helper
function AnimatedCounter({ value, duration = 1200, formatter = (v) => `$${v.toLocaleString()}` }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value) || 0;
    if (end === 0) {
      setCurrent(0);
      return;
    }
    
    const startTime = performance.now();

    const update = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing out quad
      const ease = progress * (2 - progress);
      const val = Math.floor(ease * end);

      setCurrent(val);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        setCurrent(end);
      }
    };

    requestAnimationFrame(update);
  }, [value, duration]);

  return <span>{formatter(current)}</span>;
}

export default function AuditResultsClient({ id, initialData }) {
  const [audit, setAudit] = useState(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState('');
  
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [summary, setSummary] = useState(initialData?.summary || '');

  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [submittingLead, setSubmittingLead] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState(false);
  const [leadError, setLeadError] = useState('');

  const [appUrl, setAppUrl] = useState('http://localhost:3000');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setAppUrl(window.location.origin);
    }
  }, []);

  // Safe client fallback if server could not fetch the audit or if loaded in offline environment
  useEffect(() => {
    if (initialData) return;

    const fetchAudit = async () => {
      try {
        const response = await fetch(`/api/audit?id=${id}`);
        if (!response.ok) {
          // Check localstorage
          const localData = localStorage.getItem('credex_audit_form');
          if (localData) {
            const { runAudit } = await import('@/lib/auditEngine');
            const parsed = JSON.parse(localData);
            const activeTools = {};
            Object.keys(parsed.tools || {}).forEach(k => {
              if (parsed.tools[k].active) {
                activeTools[k] = parsed.tools[k];
              }
            });

            const computed = runAudit({
              teamSize: parsed.teamSize || 1,
              primaryUseCase: parsed.primaryUseCase || 'mixed',
              tools: activeTools
            });

            setAudit({
              id,
              teamSize: parsed.teamSize || 1,
              primaryUseCase: parsed.primaryUseCase || 'mixed',
              formInput: parsed,
              auditResults: computed,
              emailCaptured: false,
              createdAt: new Date().toISOString()
            });
            setLoading(false);
            return;
          }
          throw new Error('Audit report not found.');
        }

        const data = await response.json();
        setAudit(data);
        if (data.summary) {
          setSummary(data.summary);
        }
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Unable to retrieve audit details.');
        setLoading(false);
      }
    };

    fetchAudit();
  }, [id, initialData]);

  // Generate OpenAI summary if missing
  useEffect(() => {
    if (!audit || summary || generatingSummary) return;

    const generateAISummary = async () => {
      setGeneratingSummary(true);
      try {
        const response = await fetch('/api/summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ auditId: id })
        });
        
        if (response.ok) {
          const data = await response.json();
          setSummary(data.summary);
          setAudit(prev => ({ ...prev, summary: data.summary }));
        }
      } catch (e) {
        console.error('Error generating summary:', e);
      } finally {
        setGeneratingSummary(false);
      }
    };

    generateAISummary();
  }, [audit, summary, id, generatingSummary]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`${appUrl}/audit/${id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    setSubmittingLead(true);
    setLeadError('');

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auditId: id,
          email,
          companyName,
          role,
          honeypot: ''
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit email. Please try again.');
      }

      setLeadSuccess(true);
      setAudit(prev => ({ ...prev, emailCaptured: true }));
    } catch (err) {
      setLeadError(err.message);
    } finally {
      setSubmittingLead(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-screen max-w-4xl mx-auto space-y-8 w-full">
        <div className="w-16 h-16 rounded-full border-4 border-zinc-900 border-t-purple-500 animate-spin" />
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-zinc-200">Re-evaluating AI Stack Subscriptions...</h2>
          <p className="text-sm text-zinc-500">Checking seat licensing thresholds and SaaS double-billing metrics.</p>
        </div>
      </div>
    );
  }

  if (error || !audit) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto min-h-screen">
        <div className="w-14 h-14 rounded-full bg-red-950/30 border border-red-900/60 flex items-center justify-center text-red-400 mb-6">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold text-zinc-100">Audit Not Found</h2>
        <p className="text-zinc-400 mt-2 text-sm">
          The requested audit report ID does not exist or has been removed. You can return to the homepage to run a new audit.
        </p>
        <Link href="/" className="mt-8">
          <Button className="bg-white text-zinc-950 hover:bg-zinc-200 cursor-pointer">
            Go to Homepage
          </Button>
        </Link>
      </div>
    );
  }

  const { auditResults, emailCaptured } = audit;
  const { totalCurrentMonthlySpend, totalProposedMonthlySpend, totalMonthlySavings, totalAnnualSavings, recommendations } = auditResults;
  const hasSavings = totalMonthlySavings > 0;

  // Calculate SaaS Insights
  const teamCount = parseInt(audit.teamSize) || 1;
  const spendPerDeveloper = Math.round(totalCurrentMonthlySpend / teamCount);
  const savingsPercent = totalCurrentMonthlySpend > 0 ? Math.round((totalMonthlySavings / totalCurrentMonthlySpend) * 100) : 0;
  
  // Find most expensive tool
  let mostExpensiveToolName = 'None';
  let maxToolSpend = 0;
  
  const formTools = audit.formInput?.tools || {};
  Object.keys(formTools).forEach(k => {
    const t = formTools[k];
    if (t.active && t.monthlySpend > maxToolSpend) {
      maxToolSpend = t.monthlySpend;
      mostExpensiveToolName = AI_TOOLS[k]?.name || k;
    }
  });

  // Find biggest optimization opportunity
  const savingsRecommendations = recommendations.filter(r => r.monthlySavings > 0);
  const biggestOpt = savingsRecommendations.length > 0 
    ? [...savingsRecommendations].sort((a, b) => b.monthlySavings - a.monthlySavings)[0]
    : null;

  return (
    <div className="flex-1 flex flex-col">
      {/* Mini Nav Bar */}
      <header className="border-b border-zinc-900/40 bg-zinc-950/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-semibold">Back to Editor</span>
          </Link>
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsShareOpen(true)}
              className="border-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Report
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Savings Section */}
      <section className="pt-16 pb-14 text-center px-6 relative overflow-hidden">
        {/* Glowing visual indicators */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -z-10" />
        
        <div className="max-w-3xl mx-auto flex flex-col items-center">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-800 text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-6">
            <Clock className="w-3.5 h-3.5 text-purple-400" />
            <span>Audit Complete • Verified Pricing</span>
          </div>
          
          {hasSavings ? (
            <div className="space-y-3 animate-in fade-in zoom-in-95 duration-500">
              <span className="text-zinc-400 text-base md:text-lg font-medium block">You could save</span>
              <div className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-2 leading-none">
                <AnimatedCounter value={totalMonthlySavings} formatter={(v) => `$${v.toLocaleString()}/mo`} />
              </div>
              <div className="text-xl md:text-2xl text-emerald-400 font-bold tracking-tight">
                <AnimatedCounter value={totalAnnualSavings} formatter={(v) => `$${v.toLocaleString()}/year`} />
              </div>
              {savingsPercent > 0 && (
                <div className="inline-block mt-4 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-bold">
                  -{savingsPercent}% Total Stack Reduction
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500 max-w-xl">
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-2 leading-tight">
                Your AI Stack is Fully Optimized
              </h1>
              <p className="text-sm md:text-base text-zinc-400 leading-relaxed">
                Your AI stack already appears reasonably optimized. We’ll notify you if future pricing changes create additional savings opportunities.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Spend Comparison Cards */}
      {hasSavings && (
        <section className="px-6 max-w-4xl mx-auto w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="bg-zinc-900/20 border-zinc-800/80 p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Current Monthly Spend</span>
                <span className="text-2xl font-extrabold text-zinc-200">${totalCurrentMonthlySpend}</span>
              </div>
              <div className="w-10 h-10 rounded-lg bg-red-500/5 border border-red-500/10 flex items-center justify-center text-red-400">
                <TrendingDown className="w-5 h-5 transform rotate-180" />
              </div>
            </Card>
            <Card className="bg-zinc-900/20 border-zinc-800/80 p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Optimized Monthly Spend</span>
                <span className="text-2xl font-extrabold text-emerald-400">${totalProposedMonthlySpend}</span>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-400">
                <Check className="w-5 h-5" />
              </div>
            </Card>
          </div>
        </section>
      )}

      {/* Main Grid */}
      <main className="pt-8 pb-24 px-6 max-w-4xl mx-auto w-full space-y-8">
        
        {/* SaaS Analytics Insight Cards */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 px-1">SaaS Stack Analytics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-zinc-900/10 border-zinc-850 p-4">
              <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Spend Per Developer</span>
              <span className="text-base font-bold text-zinc-200 mt-1 block">${spendPerDeveloper}/mo</span>
            </Card>
            <Card className="bg-zinc-900/10 border-zinc-850 p-4">
              <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Most Expensive Tool</span>
              <span className="text-base font-bold text-zinc-200 mt-1 block truncate" title={mostExpensiveToolName}>
                {mostExpensiveToolName}
              </span>
            </Card>
            <Card className="bg-zinc-900/10 border-zinc-850 p-4">
              <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Total Seats Tracked</span>
              <span className="text-base font-bold text-zinc-200 mt-1 block">{teamCount} user(s)</span>
            </Card>
            <Card className="bg-zinc-900/10 border-zinc-850 p-4">
              <span className="text-[10px] text-zinc-500 block uppercase font-semibold">Annual Savings Potential</span>
              <span className="text-base font-bold text-emerald-400 mt-1 block">
                {hasSavings ? `${savingsPercent}%` : '0%'}
              </span>
            </Card>
          </div>
        </section>

        {/* AI Consultant Summary */}
        <Card className="animated-border border-purple-900/15 dark:bg-purple-950/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 glow-purple opacity-40 blur-2xl pointer-events-none" />
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2 text-purple-400 mb-1">
              <Sparkles className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">AI Consultant Summary</span>
            </div>
            <CardTitle className="text-lg font-bold text-zinc-100">
              Executive Cost Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="text-zinc-300 text-sm leading-relaxed">
            {generatingSummary && !summary ? (
              <div className="space-y-2.5 animate-pulse">
                <div className="h-4 bg-zinc-800 rounded w-full" />
                <div className="h-4 bg-zinc-800 rounded w-11/12" />
                <div className="h-4 bg-zinc-800 rounded w-4/5" />
              </div>
            ) : (
              <p>{summary}</p>
            )}
          </CardContent>
        </Card>

        {/* Biggest opportunity callout */}
        {hasSavings && biggestOpt && (
          <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-900/40 flex items-start space-x-3 text-sm text-purple-200">
            <Sparkles className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block text-purple-300">Biggest Optimization Opportunity</span>
              <p className="text-xs text-purple-300/80 mt-1">
                Standardize your stack and downgrade {biggestOpt.toolName} to save <span className="font-bold text-white">${biggestOpt.monthlySavings}/mo</span> (${biggestOpt.annualSavings}/yr). {biggestOpt.reason}
              </p>
            </div>
          </div>
        )}

        {/* Optimizations List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Detailed Recommendations</h2>
            {hasSavings && (
              <span className="text-xs text-zinc-400 font-semibold">{savingsRecommendations.length} action(s) available</span>
            )}
          </div>
          
          {recommendations.length === 0 ? (
            <Card className="border-zinc-850 bg-zinc-900/5 p-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-4" />
              <h3 className="font-bold text-zinc-200">Stack fully optimized</h3>
              <p className="text-xs text-zinc-450 mt-1.5 max-w-xs mx-auto leading-relaxed">
                All subscriptions, licenses, and seats align perfectly with your organizational parameters.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {recommendations.map((rec, idx) => {
                const isEducational = rec.monthlySavings === 0;

                return (
                  <Card key={idx} className="border-zinc-850 bg-zinc-900/10 hover:border-zinc-800 transition-colors p-5">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                      <div className="space-y-3.5 flex-1">
                        {/* Header Row */}
                        <div className="flex items-center space-x-2.5">
                          <div className="flex-shrink-0">
                            {getVendorIcon(rec.toolId, 'w-6 h-6')}
                          </div>
                          <div>
                            <span className="font-bold text-sm text-zinc-100 block">{rec.toolName}</span>
                            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">{rec.currentToolAndPlan}</span>
                          </div>
                        </div>

                        {/* Transition block */}
                        <div className="flex items-center text-xs space-x-2 bg-zinc-950/40 p-2.5 rounded-lg border border-zinc-900 w-fit">
                          <span className="text-zinc-500 font-medium">{rec.currentToolAndPlan || rec.currentSetup}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
                          <span className="text-zinc-200 font-semibold">{rec.recommendedToolAndPlan || rec.recommendation}</span>
                        </div>

                        {/* Reasoning */}
                        <p className="text-xs text-zinc-400 leading-relaxed max-w-2xl">
                          {rec.reason}
                        </p>
                      </div>

                      {/* Right Savings Columns */}
                      {!isEducational ? (
                        <div className="md:text-right flex-shrink-0 flex md:flex-col items-baseline md:items-end justify-between border-t md:border-t-0 border-zinc-900 pt-3 md:pt-0">
                          <span className="text-xs text-zinc-500 md:hidden font-semibold">Potential Savings:</span>
                          <div>
                            <div className="text-lg font-bold text-emerald-400">${rec.monthlySavings}/mo</div>
                            <div className="text-[10px] text-zinc-550 font-medium">${rec.annualSavings}/yr saved</div>
                          </div>
                        </div>
                      ) : (
                        <div className="md:text-right flex-shrink-0 flex md:flex-col items-baseline md:items-end justify-between border-t md:border-t-0 border-zinc-900 pt-3 md:pt-0">
                          <span className="text-xs text-zinc-500 md:hidden font-semibold">Type:</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 uppercase tracking-wider">
                            Advisory
                          </span>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Lead Capture Form */}
        {!emailCaptured && (
          <Card className="animated-border border-zinc-800 bg-zinc-900/20 p-8">
            {leadSuccess ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-zinc-200">Weekly Pricing Alerts Enabled</h3>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                  Excellent! We've successfully saved your audit results. We will monitor major vendor pricing updates and notify you of new savings opportunities.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-zinc-100">
                    {hasSavings ? 'Save & Export This Report' : 'Get Weekly Pricing Alerts'}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    {hasSavings 
                      ? 'Secure this breakdown and receive pricing alerts. We’ll notify you if major vendors drop plan fees or introduce cost savings.'
                      : 'Stay optimized. We monitor vendor pricing changes and alert you immediately when new savings opportunities arise.'
                    }
                  </p>
                </div>

                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label id="lead-email-label" htmlFor="lead-email-input" className="block text-xs font-semibold text-zinc-400 mb-1.5">
                        Email Address
                      </label>
                      <Input
                        id="lead-email-input"
                        type="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="border-zinc-800 bg-zinc-950 h-10 text-xs"
                        aria-labelledby="lead-email-label"
                        required
                      />
                    </div>
                    <div>
                      <label id="lead-company-label" htmlFor="lead-company-input" className="block text-xs font-semibold text-zinc-400 mb-1.5">
                        Company Name (Optional)
                      </label>
                      <Input
                        id="lead-company-input"
                        type="text"
                        placeholder="e.g. Acme Corp"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="border-zinc-800 bg-zinc-950 h-10 text-xs"
                        aria-labelledby="lead-company-label"
                      />
                    </div>
                    <div>
                      <label id="lead-role-label" htmlFor="lead-role-select" className="block text-xs font-semibold text-zinc-400 mb-1.5">
                        Your Role (Optional)
                      </label>
                      <Select
                        id="lead-role-select"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="border-zinc-800 bg-zinc-950 text-xs h-10 py-1"
                        aria-labelledby="lead-role-label"
                      >
                        <option value="">Select Role</option>
                        <option value="founder">Founder / CEO</option>
                        <option value="cto">CTO / Eng Director</option>
                        <option value="pm">Product Manager</option>
                        <option value="finance">Finance / Operations</option>
                        <option value="engineer">Software Engineer</option>
                      </Select>
                    </div>
                  </div>

                  {leadError && (
                    <div className="text-xs text-red-400 flex items-center space-x-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{leadError}</span>
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <Button 
                      type="submit" 
                      disabled={submittingLead}
                      className="w-full md:w-auto font-bold bg-white text-zinc-950 hover:bg-zinc-200 text-xs h-10 px-6 cursor-pointer"
                    >
                      {submittingLead ? 'Submitting...' : (hasSavings ? 'Save & Send Report' : 'Enable Pricing Alerts')}
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </Card>
        )}

        {/* Pricing Credibility Signals */}
        <section className="py-6 border-t border-zinc-900 text-center space-y-4">
          <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
            ✓ Pricing verified from official vendor sources • Updated weekly
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-6 opacity-40 grayscale hover:opacity-60 transition-opacity duration-200">
            <div className="flex items-center space-x-1">
              {getVendorIcon('chatgpt', 'w-4 h-4')}
              <span className="text-[11px] font-semibold text-zinc-400">OpenAI</span>
            </div>
            <div className="flex items-center space-x-1">
              {getVendorIcon('claude', 'w-4 h-4')}
              <span className="text-[11px] font-semibold text-zinc-400">Anthropic</span>
            </div>
            <div className="flex items-center space-x-1">
              {getVendorIcon('cursor', 'w-4 h-4')}
              <span className="text-[11px] font-semibold text-zinc-400">Cursor</span>
            </div>
            <div className="flex items-center space-x-1">
              {getVendorIcon('copilot', 'w-4 h-4')}
              <span className="text-[11px] font-semibold text-zinc-400">GitHub</span>
            </div>
            <div className="flex items-center space-x-1">
              {getVendorIcon('gemini', 'w-4 h-4')}
              <span className="text-[11px] font-semibold text-zinc-400">Google</span>
            </div>
            <div className="flex items-center space-x-1">
              {getVendorIcon('windsurf', 'w-4 h-4')}
              <span className="text-[11px] font-semibold text-zinc-400">Windsurf</span>
            </div>
          </div>
        </section>

        {/* Security lock */}
        <div className="text-center text-[9px] text-zinc-650 flex items-center justify-center space-x-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-zinc-550" />
          <span>Security Lock: Your emails and metadata are protected and never displayed on public share URLs.</span>
        </div>
      </main>

      {/* Share Modal */}
      <Modal 
        isOpen={isShareOpen} 
        onClose={() => setIsShareOpen(false)} 
        title="Share Audit Report"
      >
        <div className="space-y-4">
          <p className="text-xs text-zinc-400 leading-relaxed">
            Distribute this direct link to your stakeholders. Captured email details are hidden for security.
          </p>

          <div className="flex items-center space-x-2">
            <Input 
              type="text" 
              readOnly 
              value={`${appUrl}/audit/${id}`}
              className="border-zinc-800 bg-zinc-950 text-xs h-10 select-all"
            />
            <Button 
              onClick={handleCopyLink}
              className="bg-white text-zinc-950 hover:bg-zinc-200 text-xs h-10 px-4 flex-shrink-0 cursor-pointer"
            >
              {copied ? 'Copied!' : 'Copy Link'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-8 bg-zinc-950 px-6 mt-auto text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} Credex. All rights reserved.
      </footer>
    </div>
  );
}
