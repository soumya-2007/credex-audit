'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Layers, 
  TrendingDown, 
  DollarSign,
  HelpCircle,
  AlertTriangle,
  Lock,
  ChevronDown,
  Info,
  CheckCircle2,
  Clock,
  Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { AI_TOOLS } from '@/lib/pricing';
import { getVendorIcon } from '@/components/VendorLogos';

const INITIAL_FORM_STATE = {
  teamSize: 1,
  primaryUseCase: 'mixed',
  tools: {
    cursor: { active: false, plan: 'pro', monthlySpend: 0, seats: 1 },
    copilot: { active: false, plan: 'individual', monthlySpend: 0, seats: 1 },
    claude: { active: false, plan: 'pro', monthlySpend: 0, seats: 1 },
    chatgpt: { active: false, plan: 'plus', monthlySpend: 0, seats: 1 },
    openai: { active: false, plan: 'pay_as_you_go', monthlySpend: 0, seats: 1 },
    anthropic: { active: false, plan: 'pay_as_you_go', monthlySpend: 0, seats: 1 },
    gemini: { active: false, plan: 'advanced', monthlySpend: 0, seats: 1 },
    windsurf: { active: false, plan: 'pro', monthlySpend: 0, seats: 1 },
  }
};

const TOOL_GROUPS = [
  {
    id: "coding",
    name: "Coding Companions",
    description: "IDE extensions, code editors, and agentic workspace tools.",
    tools: ["cursor", "copilot", "windsurf"]
  },
  {
    id: "assistants",
    name: "General Assistants",
    description: "Reasoning interfaces, writing models, and web clients.",
    tools: ["chatgpt", "claude", "gemini"]
  },
  {
    id: "apis",
    name: "Developer APIs",
    description: "Pay-as-you-go APIs for token consumption.",
    tools: ["openai", "anthropic"]
  }
];

export default function Home() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeFaq, setActiveFaq] = useState(null);

  // Hydration safety: only read/write localStorage after mounting on client
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('credex_audit_form');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setFormState(prev => ({
          ...prev,
          teamSize: parsed.teamSize ?? prev.teamSize,
          primaryUseCase: parsed.primaryUseCase ?? prev.primaryUseCase,
          tools: {
            ...prev.tools,
            ...Object.keys(prev.tools).reduce((acc, key) => {
              if (parsed.tools?.[key]) {
                acc[key] = { ...prev.tools[key], ...parsed.tools[key] };
              }
              return acc;
            }, {})
          }
        }));
      } catch (e) {
        console.error('Error loading saved state:', e);
      }
    }
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('credex_audit_form', JSON.stringify(formState));
    }
  }, [formState, mounted]);

  const handleScrollToForm = () => {
    const el = document.getElementById('audit-form-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleTool = (toolId) => {
    setFormState(prev => {
      const current = prev.tools[toolId];
      const nextActive = !current.active;
      
      let defaultSpend = 0;
      if (nextActive) {
        const meta = AI_TOOLS[toolId];
        const planObj = meta.plans.find(p => p.id === current.plan);
        const price = planObj ? planObj.price : 0;
        
        if (current.plan === 'team') {
          if (toolId === 'claude') {
            defaultSpend = Math.max(5, current.seats) * price;
          } else if (toolId === 'chatgpt') {
            defaultSpend = Math.max(2, current.seats) * price;
          } else {
            defaultSpend = current.seats * price;
          }
        } else {
          defaultSpend = current.seats * price;
        }
      }

      return {
        ...prev,
        tools: {
          ...prev.tools,
          [toolId]: {
            ...current,
            active: nextActive,
            monthlySpend: nextActive ? defaultSpend : 0
          }
        }
      };
    });
  };

  const handleToolChange = (toolId, field, value) => {
    setFormState(prev => {
      const current = prev.tools[toolId];
      const updated = { ...current, [field]: value };

      if (field === 'plan' || field === 'seats') {
        const meta = AI_TOOLS[toolId];
        const seatsNum = field === 'seats' ? parseInt(value) || 0 : current.seats;
        const planId = field === 'plan' ? value : current.plan;
        
        const planObj = meta.plans.find(p => p.id === planId);
        const price = planObj ? planObj.price : 0;

        if (planId === 'pay_as_you_go') {
          updated.monthlySpend = current.monthlySpend || 0;
        } else if (planId === 'team') {
          if (toolId === 'claude') {
            updated.monthlySpend = Math.max(5, seatsNum) * price;
          } else if (toolId === 'chatgpt') {
            updated.monthlySpend = Math.max(2, seatsNum) * price;
          } else {
            updated.monthlySpend = seatsNum * price;
          }
        } else {
          updated.monthlySpend = seatsNum * price;
        }
      }

      return {
        ...prev,
        tools: {
          ...prev.tools,
          [toolId]: updated
        }
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const activeTools = {};
    let hasActiveTools = false;

    Object.keys(formState.tools).forEach(key => {
      const t = formState.tools[key];
      if (t.active) {
        activeTools[key] = {
          plan: t.plan,
          monthlySpend: parseFloat(t.monthlySpend) || 0,
          seats: parseInt(t.seats) || 0
        };
        hasActiveTools = true;
      }
    });

    if (!hasActiveTools) {
      setError('Please select at least one active AI tool in your stack.');
      setLoading(false);
      return;
    }

    const payload = {
      formInput: {
        teamSize: parseInt(formState.teamSize) || 1,
        primaryUseCase: formState.primaryUseCase,
        tools: activeTools
      },
      honeypot: ''
    };

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Failed to compute audit. Please try again.');
      }

      const data = await response.json();
      router.push(`/audit/${data.id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const FAQs = [
    {
      q: "Does this require connecting our company API keys or code repositories?",
      a: "No. This tool is completely self-reported and secure. We evaluate plans, seats, and monthly budgets against billing tiers and stack patterns to uncover cost leakages without accessing your credentials or raw code data."
    },
    {
      q: "How does the audit engine identify savings?",
      a: "We analyze seat-level licensing rules (e.g., minimum seat thresholds on Team plans, Enterprise premiums) and flag overlapping capabilities (e.g., developers with both Cursor and Copilot subscriptions, or teams paying for three separate chat assistant providers)."
    },
    {
      q: "Can I share the generated audit results with my CFO or team?",
      a: "Yes. Every audit creates a unique, shareable URL. You can save your report using the email capture modal to receive a permanent copy and link, which you can distribute."
    },
    {
      q: "Are the recommendations updated for recent price cuts and changes?",
      a: "Yes. Our engine uses standard, up-to-date licensing fees for Cursor, Copilot, ChatGPT, Claude, Gemini, Windsurf, and API integrations as of mid-2026."
    }
  ];

  return (
    <div className="flex-1 flex flex-col">
      {/* Header / Nav */}
      <header className="border-b border-zinc-900/45 bg-zinc-950/60 backdrop-blur-md sticky top-0 z-45">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-zinc-950">
              C
            </div>
            <span className="font-bold tracking-tight text-lg text-zinc-50">
              Credex 
              <span className="font-light text-zinc-400 text-sm ml-1.5 border-l border-zinc-800 pl-1.5 uppercase tracking-widest">
                AI Spend Audit
              </span>
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={handleScrollToForm} className="border-zinc-800 text-zinc-300 hover:text-white cursor-pointer">
              Launch Audit
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-28 pb-20 overflow-hidden flex flex-col items-center text-center px-6">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs text-purple-400 font-bold mb-8 shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Identify Licensing Inefficiencies & Seat Redundancies</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white max-w-3xl mb-8 leading-[1.08]">
            Audit and Optimize Your Startup’s <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">AI Spend</span>
          </h1>

          <p className="text-base md:text-xl text-zinc-400 max-w-2xl mb-10 leading-relaxed">
            Uncover seat double-billing, licensing overlaps, and API leaks. Run a clean, deterministic cost audit on your development stack in 60 seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Button size="lg" onClick={handleScrollToForm} className="w-full sm:w-auto font-bold text-zinc-950 bg-white hover:bg-zinc-200 cursor-pointer">
              Start Cost Audit
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <span className="text-zinc-500 text-xs flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              100% Free • Verified pricing schemas
            </span>
          </div>
        </div>
      </section>

      {/* Credibility Signals B2B Banner */}
      <section className="py-8 border-y border-zinc-900 bg-zinc-950 text-center">
        <div className="max-w-7xl mx-auto px-6">
          <span className="text-[10px] uppercase font-bold text-zinc-550 tracking-wider block mb-4">
            Verified database pricing for major platforms
          </span>
          <div className="flex flex-wrap items-center justify-center gap-8 opacity-55 grayscale">
            <div className="flex items-center space-x-1.5">
              {getVendorIcon('chatgpt', 'w-4.5 h-4.5')}
              <span className="text-xs font-semibold text-zinc-450">OpenAI</span>
            </div>
            <div className="flex items-center space-x-1.5">
              {getVendorIcon('claude', 'w-4.5 h-4.5')}
              <span className="text-xs font-semibold text-zinc-450">Anthropic</span>
            </div>
            <div className="flex items-center space-x-1.5">
              {getVendorIcon('cursor', 'w-4.5 h-4.5')}
              <span className="text-xs font-semibold text-zinc-450">Cursor</span>
            </div>
            <div className="flex items-center space-x-1.5">
              {getVendorIcon('copilot', 'w-4.5 h-4.5')}
              <span className="text-xs font-semibold text-zinc-450">GitHub</span>
            </div>
            <div className="flex items-center space-x-1.5">
              {getVendorIcon('gemini', 'w-4.5 h-4.5')}
              <span className="text-xs font-semibold text-zinc-450">Google</span>
            </div>
            <div className="flex items-center space-x-1.5">
              {getVendorIcon('windsurf', 'w-4.5 h-4.5')}
              <span className="text-xs font-semibold text-zinc-450">Windsurf</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Value Props */}
      <section className="py-20 bg-zinc-950/20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-zinc-50">Audited in Less Than a Minute</h2>
            <p className="text-zinc-450 mt-3">Credex evaluates subscription metrics against standardized cost boundaries.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="animated-border p-6 bg-zinc-900/10 border-zinc-850">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-100">Stack Overlaps</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Flag developers holding duplicate licenses for multiple AI code generation platforms (e.g. active seats on both Cursor and GitHub Copilot).
              </p>
            </Card>

            <Card className="animated-border p-6 bg-zinc-900/10 border-zinc-850">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6">
                <TrendingDown className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-100">Ghost Seats</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Identify empty seat requirements. Teams locked into Team plans (Claude or ChatGPT) pay high minimum platform entry fees that we bypass.
              </p>
            </Card>

            <Card className="animated-border p-6 bg-zinc-900/10 border-zinc-850">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-6">
                <DollarSign className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-100">API Allocation</h3>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Verify pay-as-you-go API consumption vs fixed plan alternatives. Advise on consumption limits to prevent script-driven budget overruns.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Main Form Section */}
      <section id="audit-form-section" className="py-24 border-t border-zinc-900 bg-zinc-950 scroll-mt-16 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-white">Enter Your AI Stack</h2>
            <p className="text-zinc-400 mt-3 text-sm">Select the subscriptions active in your workspace to run the audit engine.</p>
          </div>

          {!mounted ? (
            <Card className="border-zinc-800 bg-zinc-900/50 p-8 flex items-center justify-center h-96">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-8 h-8 rounded-full border-2 border-zinc-700 border-t-purple-500 animate-spin" />
                <span className="text-zinc-500 text-sm">Initializing stack configurations...</span>
              </div>
            </Card>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Meta Config */}
              <Card className="border-zinc-850 bg-zinc-900/10 p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label id="team-size-label" htmlFor="team-size-input" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Total Stack Users (Seats)
                    </label>
                    <Input
                      id="team-size-input"
                      type="number"
                      min="1"
                      placeholder="e.g. 5"
                      value={formState.teamSize}
                      onChange={(e) => setFormState(prev => ({ ...prev, teamSize: e.target.value }))}
                      className="border-zinc-800 bg-zinc-950 focus:border-zinc-700 text-zinc-50 h-10 text-xs"
                      aria-labelledby="team-size-label"
                      required
                    />
                    <span className="text-[10px] text-zinc-550 mt-1.5 block">Helps optimize minimum thresholds for team tiers.</span>
                  </div>

                  <div>
                    <label id="use-case-label" htmlFor="use-case-select" className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Primary Engineering Focus
                    </label>
                    <Select
                      id="use-case-select"
                      value={formState.primaryUseCase}
                      onChange={(e) => setFormState(prev => ({ ...prev, primaryUseCase: e.target.value }))}
                      className="border-zinc-800 bg-zinc-950 text-zinc-50 h-10 text-xs py-1"
                      aria-labelledby="use-case-label"
                    >
                      <option value="coding" className="bg-zinc-950">Software Development / Coding</option>
                      <option value="writing" className="bg-zinc-950">Content Generation & Writing</option>
                      <option value="research" className="bg-zinc-950">Academic Research & Analysis</option>
                      <option value="data" className="bg-zinc-950">Data Engineering</option>
                      <option value="mixed" className="bg-zinc-950">Mixed Workspace Use</option>
                    </Select>
                  </div>
                </div>
              </Card>

              {/* Grouped Tools Grid */}
              <div className="space-y-6">
                {TOOL_GROUPS.map((group) => (
                  <div key={group.id} className="space-y-3">
                    <div className="px-1">
                      <h4 className="text-xs font-bold text-zinc-350 uppercase tracking-widest">{group.name}</h4>
                      <p className="text-[11px] text-zinc-500 mt-0.5">{group.description}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5">
                      {group.tools.map((toolId) => {
                        const meta = AI_TOOLS[toolId];
                        const state = formState.tools[toolId];
                        
                        return (
                          <div 
                            key={toolId} 
                            className={`rounded-xl border transition-all duration-200 ${
                              state.active 
                                ? 'border-zinc-700 bg-zinc-900/35 shadow-sm' 
                                : 'border-zinc-900 bg-zinc-950/20 hover:border-zinc-800'
                            }`}
                          >
                            {/* Toggle Row */}
                            <div 
                              className="p-4 flex items-center justify-between cursor-pointer select-none"
                              onClick={() => handleToggleTool(toolId)}
                            >
                              <div className="flex items-center space-x-3">
                                <input
                                  type="checkbox"
                                  checked={state.active}
                                  onChange={() => {}} 
                                  className="w-4 h-4 rounded border-zinc-800 bg-zinc-950 text-purple-500 focus:ring-purple-500/50 cursor-pointer"
                                  id={`checkbox-${toolId}`}
                                />
                                <div className="flex items-center space-x-2">
                                  {getVendorIcon(toolId, 'w-5.5 h-5.5')}
                                  <div>
                                    <label htmlFor={`checkbox-${toolId}`} className="font-bold text-xs text-zinc-200 block cursor-pointer">
                                      {meta.name}
                                    </label>
                                  </div>
                                </div>
                              </div>

                              {state.active && (
                                <div className="text-xs font-semibold text-zinc-400">
                                  Spend: ${state.monthlySpend}/mo
                                </div>
                              )}
                            </div>

                            {/* Inputs Panel (Expandable accordion) */}
                            {state.active && (
                              <div className="px-4 pb-4 pt-1.5 border-t border-zinc-900 grid grid-cols-1 md:grid-cols-3 gap-3.5 animate-in slide-in-from-top-1 duration-150">
                                <div>
                                  <label id={`plan-label-${toolId}`} htmlFor={`plan-select-${toolId}`} className="block text-[10px] font-semibold text-zinc-550 uppercase mb-1">
                                    Plan Tier
                                  </label>
                                  <Select
                                    id={`plan-select-${toolId}`}
                                    value={state.plan}
                                    onChange={(e) => handleToolChange(toolId, 'plan', e.target.value)}
                                    className="border-zinc-850 bg-zinc-950 text-xs h-9 py-1"
                                    aria-labelledby={`plan-label-${toolId}`}
                                  >
                                    {meta.plans.map((p) => (
                                      <option key={p.id} value={p.id} className="bg-zinc-950">
                                        {p.name} (${p.price > 0 ? `$${p.price}` : 'Free'}{p.price > 0 && p.id !== 'pay_as_you_go' ? '/seat' : ''})
                                      </option>
                                    ))}
                                  </Select>
                                </div>

                                <div>
                                  <label id={`seats-label-${toolId}`} htmlFor={`seats-input-${toolId}`} className="block text-[10px] font-semibold text-zinc-550 uppercase mb-1">
                                    Active Seats
                                  </label>
                                  <Input
                                    id={`seats-input-${toolId}`}
                                    type="number"
                                    min="1"
                                    placeholder="Seats"
                                    value={state.seats}
                                    onChange={(e) => handleToolChange(toolId, 'seats', e.target.value)}
                                    className="border-zinc-850 bg-zinc-950 text-xs h-9 py-1"
                                    aria-labelledby={`seats-label-${toolId}`}
                                    disabled={state.plan === 'pay_as_you_go'}
                                  />
                                </div>

                                <div>
                                  <label id={`spend-label-${toolId}`} htmlFor={`spend-input-${toolId}`} className="block text-[10px] font-semibold text-zinc-550 uppercase mb-1">
                                    Monthly Spend ($)
                                  </label>
                                  <Input
                                    id={`spend-input-${toolId}`}
                                    type="number"
                                    min="0"
                                    placeholder="Spend"
                                    value={state.monthlySpend}
                                    onChange={(e) => handleToolChange(toolId, 'monthlySpend', e.target.value)}
                                    className="border-zinc-850 bg-zinc-950 text-xs h-9 py-1"
                                    aria-labelledby={`spend-label-${toolId}`}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Submit & Error Block */}
              {error && (
                <div className="p-4 rounded-xl bg-red-950/20 border border-red-900/50 flex items-center space-x-3 text-red-200 text-xs">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  disabled={loading} 
                  className="w-full md:w-auto font-bold bg-white text-zinc-950 hover:bg-zinc-200 cursor-pointer text-xs h-10 px-6"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 rounded-full border-2 border-zinc-900 border-t-transparent animate-spin" />
                      <span>Computing spend parameters...</span>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <span>Compute Cost Audit</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </div>
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 border-t border-zinc-900 bg-zinc-950/20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-zinc-50">Operational Flow</h2>
            <p className="text-zinc-450 mt-3 text-sm">Three logical steps to unlock stack efficiencies.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 text-white font-bold flex items-center justify-center mb-6 text-sm">
                1
              </div>
              <h3 className="font-bold text-base text-zinc-200">Provide Current Configurations</h3>
              <p className="text-xs text-zinc-450 mt-2 max-w-xs leading-relaxed">
                Input the licenses, seat quantities, and API budgets currently used across engineering pipelines.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 text-white font-bold flex items-center justify-center mb-6 text-sm">
                2
              </div>
              <h3 className="font-bold text-base text-zinc-200">Execute Audit Logic</h3>
              <p className="text-xs text-zinc-450 mt-2 max-w-xs leading-relaxed">
                The engine correlates your configurations against seat constraints, bulk parameters, and duplicate coding tools.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 text-white font-bold flex items-center justify-center mb-6 text-sm">
                3
              </div>
              <h3 className="font-bold text-base text-zinc-200">Apply Optimizations</h3>
              <p className="text-xs text-zinc-450 mt-2 max-w-xs leading-relaxed">
                Implement precise downgrades, remove ghost seats, and consolidate duplicate assistants.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 border-t border-zinc-900 bg-zinc-950 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-white">Frequently Asked Questions</h2>
            <p className="text-zinc-400 mt-3 text-sm">Answers to core compliance and engineering stack questions.</p>
          </div>

          <div className="space-y-3.5">
            {FAQs.map((faq, idx) => (
              <div 
                key={idx} 
                className="border border-zinc-850 rounded-xl overflow-hidden bg-zinc-900/5 transition-colors hover:border-zinc-800"
              >
                <div 
                  className="p-4 flex items-center justify-between cursor-pointer select-none"
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                >
                  <span className="font-bold text-xs text-zinc-200">{faq.q}</span>
                  <ChevronDown 
                    className={`w-4 h-4 text-zinc-450 transition-transform duration-200 ${
                      activeFaq === idx ? 'transform rotate-180' : ''
                    }`} 
                  />
                </div>
                {activeFaq === idx && (
                  <div className="px-4 pb-4 pt-1.5 text-xs text-zinc-400 leading-relaxed border-t border-zinc-900/60 animate-in slide-in-from-top-1">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-12 bg-zinc-950 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3 text-zinc-400">
            <div className="w-6 h-6 rounded-md bg-zinc-800 flex items-center justify-center font-bold text-xs text-white">
              C
            </div>
            <span className="text-xs">© {new Date().getFullYear()} Credex. All rights reserved.</span>
          </div>

          <div className="flex items-center space-x-4 text-xs text-zinc-550">
            <div className="flex items-center space-x-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>SSL Secured & Verified Audit Engine</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
