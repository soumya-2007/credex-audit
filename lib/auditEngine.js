import { AI_TOOLS } from './pricing';

export function runAudit(formInput) {
  const { teamSize = 1, primaryUseCase = 'mixed', tools = {} } = formInput;
  
  const recommendations = [];
  let totalCurrentSpend = 0;
  let totalProposedSpend = 0;

  // Track active coding tools and chat tools for cross-tool redundancy checks
  const activeCodingTools = [];
  const activeChatTools = [];

  // Helper to get tool config
  const getToolMetadata = (toolId) => AI_TOOLS[toolId];

  // Evaluate each tool's inputs
  Object.keys(tools).forEach((toolId) => {
    const input = tools[toolId];
    if (!input) return;

    const seats = parseInt(input.seats) || 0;
    const monthlySpend = parseFloat(input.monthlySpend) || 0;
    const plan = input.plan || 'free';

    if (seats === 0 && monthlySpend === 0) return;

    const meta = getToolMetadata(toolId);
    if (!meta) return;

    totalCurrentSpend += monthlySpend;

    // Track active categories
    if (['cursor', 'copilot', 'windsurf'].includes(toolId) && seats > 0) {
      activeCodingTools.push({ toolId, name: meta.name, seats, monthlySpend, plan });
    }
    if (['chatgpt', 'claude', 'gemini'].includes(toolId) && seats > 0) {
      activeChatTools.push({ toolId, name: meta.name, seats, monthlySpend, plan });
    }

    let rec = null;

    // Tool-specific optimization rules
    if (toolId === 'cursor') {
      if (plan === 'business' && seats === 1) {
        const proposedSpend = 20; // Pro plan is $20
        const savings = monthlySpend - proposedSpend;
        if (savings > 0) {
          rec = {
            toolId,
            toolName: meta.name,
            currentToolAndPlan: 'Cursor Business',
            recommendedToolAndPlan: 'Cursor Pro',
            currentSetup: `Business Plan (1 seat, $${monthlySpend}/mo)`,
            recommendation: 'Downgrade to Cursor Pro',
            monthlySavings: savings,
            annualSavings: savings * 12,
            reason: 'Solo developers do not require centralized administrative controls, SAML single sign-on, or shared workspace billing features. Downgrading to Cursor Pro provides the identical high-performance Composer access and model limits while cutting licensing costs in half.'
          };
          totalProposedSpend += proposedSpend;
        }
      }
    } 
    
    else if (toolId === 'copilot') {
      if (plan === 'enterprise' && seats <= 5) {
        const proposedSpend = seats * 19; // Downgrade to Business ($19/seat)
        const savings = monthlySpend - proposedSpend;
        if (savings > 0) {
          rec = {
            toolId,
            toolName: meta.name,
            currentToolAndPlan: 'GitHub Copilot Enterprise',
            recommendedToolAndPlan: 'GitHub Copilot Business',
            currentSetup: `Enterprise Plan (${seats} seat(s), $${monthlySpend}/mo)`,
            recommendation: `Downgrade to Copilot Business ($19/seat)`,
            monthlySavings: savings,
            annualSavings: savings * 12,
            reason: 'GitHub Copilot Enterprise features—such as custom model fine-tuning and automated PR summaries—carry a substantial price premium that is rarely utilized by teams under 5. Downgrading to Copilot Business retains organization-level security controls while saving $20/seat monthly.'
          };
          totalProposedSpend += proposedSpend;
        }
      } else if (plan === 'business' && seats === 1) {
        const proposedSpend = 10; // Individual plan is $10
        const savings = monthlySpend - proposedSpend;
        if (savings > 0) {
          rec = {
            toolId,
            toolName: meta.name,
            currentToolAndPlan: 'GitHub Copilot Business',
            recommendedToolAndPlan: 'GitHub Copilot Individual',
            currentSetup: `Business Plan (1 seat, $${monthlySpend}/mo)`,
            recommendation: 'Downgrade to Copilot Individual',
            monthlySavings: savings,
            annualSavings: savings * 12,
            reason: 'As a solo developer, corporate seat provisioning and domain policy configurations are redundant. Switching to Copilot Individual saves $9/month and provides identical auto-complete functionality.'
          };
          totalProposedSpend += proposedSpend;
        }
      }
    } 
    
    else if (toolId === 'claude') {
      if (plan === 'team' && seats < 5) {
        // Claude Team has a minimum of 5 seats ($150/mo). If seats entered < 5, they pay at least $150 or have unnecessary seats.
        const proposedSpend = seats * 20; // Switch to Pro ($20/seat)
        const savings = Math.max(0, monthlySpend - proposedSpend);
        if (savings > 0) {
          rec = {
            toolId,
            toolName: meta.name,
            currentToolAndPlan: 'Claude Team',
            recommendedToolAndPlan: 'Claude Pro',
            currentSetup: `Team Plan (${seats} seat(s), $${monthlySpend}/mo)`,
            recommendation: `Switch to individual Claude Pro licenses ($20/seat)`,
            monthlySavings: savings,
            annualSavings: savings * 12,
            reason: 'Anthropic Claude Team enforces a 5-seat billing minimum ($150/mo). For a small team of under 5 users, purchasing individual Claude Pro licenses ($20/user/mo) bypasses this minimum, preventing you from paying for empty "ghost" seats.'
          };
          totalProposedSpend += proposedSpend;
        }
      }
    } 
    
    else if (toolId === 'chatgpt') {
      if (plan === 'team' && seats === 1) {
        const proposedSpend = 20; // Plus plan is $20
        const savings = monthlySpend - proposedSpend;
        if (savings > 0) {
          rec = {
            toolId,
            toolName: meta.name,
            currentToolAndPlan: 'ChatGPT Team',
            recommendedToolAndPlan: 'ChatGPT Plus',
            currentSetup: `Team Plan (1 seat, $${monthlySpend}/mo)`,
            recommendation: 'Downgrade to ChatGPT Plus',
            monthlySavings: savings,
            annualSavings: savings * 12,
            reason: 'ChatGPT Team requires a minimum of 2 seats ($60/mo) to remain active. Solo users pay double for team features they cannot use. Downgrading to ChatGPT Plus ($20/mo) offers identical access to GPT-4o and custom GPTs while saving $40/month.'
          };
          totalProposedSpend += proposedSpend;
        }
      } else if (plan === 'enterprise' && seats < 10) {
        const proposedSpend = seats * 30; // Downgrade to Team ($30/seat)
        const savings = monthlySpend - proposedSpend;
        if (savings > 0) {
          rec = {
            toolId,
            toolName: meta.name,
            currentToolAndPlan: 'ChatGPT Enterprise',
            recommendedToolAndPlan: 'ChatGPT Team',
            currentSetup: `Enterprise Plan (${seats} seat(s), $${monthlySpend}/mo)`,
            recommendation: `Downgrade to ChatGPT Team ($30/seat)`,
            monthlySavings: savings,
            annualSavings: savings * 12,
            reason: 'ChatGPT Enterprise plans carry significant minimum commitments and higher seat rates (approx. $60/user). For teams under 10, ChatGPT Team provides workspace management, data privacy controls, and custom builder tools without sales contract overhead.'
          };
          totalProposedSpend += proposedSpend;
        }
      }
    } 
    
    else if (toolId === 'windsurf') {
      if (plan === 'team' && seats === 1) {
        const proposedSpend = 15; // Pro plan is $15
        const savings = monthlySpend - proposedSpend;
        if (savings > 0) {
          rec = {
            toolId,
            toolName: meta.name,
            currentToolAndPlan: 'Windsurf Team',
            recommendedToolAndPlan: 'Windsurf Pro',
            currentSetup: `Team Plan (1 seat, $${monthlySpend}/mo)`,
            recommendation: 'Downgrade to Windsurf Pro',
            monthlySavings: savings,
            annualSavings: savings * 12,
            reason: 'Windsurf Team is designed for centralized business administration. A solo developer should switch to Windsurf Pro to retain the identical Cascade AI flow state features at half the price.'
          };
          totalProposedSpend += proposedSpend;
        }
      }
    } 
    
    else if (toolId === 'gemini') {
      if (plan === 'enterprise' && seats <= 5) {
        const proposedSpend = seats * 24; // Downgrade to Business ($24/seat)
        const savings = monthlySpend - proposedSpend;
        if (savings > 0) {
          rec = {
            toolId,
            toolName: meta.name,
            currentToolAndPlan: 'Gemini Enterprise',
            recommendedToolAndPlan: 'Gemini Business',
            currentSetup: `Enterprise Plan (${seats} seat(s), $${monthlySpend}/mo)`,
            recommendation: `Downgrade to Gemini Business ($24/seat)`,
            monthlySavings: savings,
            annualSavings: savings * 12,
            reason: 'Gemini Enterprise includes advanced translation and custom meeting assistant limits that small teams rarely require. Gemini Business offers Google Workspace integration, robust data protection, and model access for a lower monthly cost.'
          };
          totalProposedSpend += proposedSpend;
        }
      }
    }

    // Default: if no specific optimization was found, keep the current spend as proposed spend
    if (!rec) {
      totalProposedSpend += monthlySpend;
    } else {
      recommendations.push(rec);
    }
  });

  // Cross-tool Redundancies
  // 1. Coding Tools Redundancy (Cursor, Copilot, Windsurf)
  if (activeCodingTools.length > 1) {
    const sortedCoding = [...activeCodingTools].sort((a, b) => b.monthlySpend - a.monthlySpend);
    const primaryCoding = sortedCoding[0];
    const redundantCoding = sortedCoding.slice(1);

    const redundantMonthlySpend = redundantCoding.reduce((sum, item) => sum + item.monthlySpend, 0);

    if (redundantMonthlySpend > 0) {
      const redundantNames = redundantCoding.map(t => t.name).join(' & ');
      recommendations.push({
        toolId: 'cross_coding',
        toolName: 'Coding Stack Consolidation',
        currentToolAndPlan: activeCodingTools.map(t => `${t.name} (${t.plan})`).join(' + '),
        recommendedToolAndPlan: `${primaryCoding.name} (${primaryCoding.plan}) Only`,
        currentSetup: `Multiple tools active: ${activeCodingTools.map(t => `${t.name} ($${t.monthlySpend}/mo)`).join(', ')}`,
        recommendation: `Consolidate onto ${primaryCoding.name}`,
        monthlySavings: redundantMonthlySpend,
        annualSavings: redundantMonthlySpend * 12,
        reason: `Your team has active subscriptions for both ${primaryCoding.name} and ${redundantNames}. Paying for multiple AI code generation tools results in overlapping capability. Standardizing on ${primaryCoding.name} unifies developer workflows and eliminates duplicate licensing fees.`
      });

      // Update proposed spend: subtract the redundant spend that is eliminated
      totalProposedSpend -= redundantMonthlySpend;
    }
  }

  // 2. Chat Assistant Redundancy (ChatGPT, Claude, Gemini)
  if (activeChatTools.length > 1) {
    const sortedChat = [...activeChatTools].sort((a, b) => b.monthlySpend - a.monthlySpend);
    const primaryChat = sortedChat[0];
    const redundantChat = sortedChat.slice(1);

    const redundantMonthlySpend = redundantChat.reduce((sum, item) => sum + item.monthlySpend, 0);

    if (redundantMonthlySpend > 0) {
      const redundantNames = redundantChat.map(t => t.name).join(' & ');
      recommendations.push({
        toolId: 'cross_chat',
        toolName: 'Assistant Consolidation',
        currentToolAndPlan: activeChatTools.map(t => `${t.name} (${t.plan})`).join(' + '),
        recommendedToolAndPlan: `${primaryChat.name} (${primaryChat.plan}) Only`,
        currentSetup: `Multiple assistants active: ${activeChatTools.map(t => `${t.name} ($${t.monthlySpend}/mo)`).join(', ')}`,
        recommendation: `Consolidate onto ${primaryChat.name}`,
        monthlySavings: redundantMonthlySpend,
        annualSavings: redundantMonthlySpend * 12,
        reason: `Your organization is paying for multiple general-purpose chat assistants (${primaryChat.name} and ${redundantNames}). Selecting a single standard assistant for the company reduces licensing overlap while maintaining full writing, research, and analysis capabilities.`
      });

      totalProposedSpend -= redundantMonthlySpend;
    }
  }

  // API usage check for small teams
  const apiTools = ['openai', 'anthropic'];
  apiTools.forEach(apiId => {
    const apiInput = tools[apiId];
    if (apiInput) {
      const monthlySpend = parseFloat(apiInput.monthlySpend) || 0;
      if (monthlySpend > 0) {
        if (monthlySpend < 15 && teamSize === 1 && ['coding', 'writing'].includes(primaryUseCase)) {
          // Low API spend for solo developer doing coding/writing
          recommendations.push({
            toolId: apiId,
            toolName: getToolMetadata(apiId).name,
            currentToolAndPlan: `${getToolMetadata(apiId).name} Pay As You Go`,
            recommendedToolAndPlan: 'Dedicated Chat Subscription',
            currentSetup: `Low API usage ($${monthlySpend}/mo)`,
            recommendation: `Switch to a flat-rate subscription (e.g., Cursor Pro or Claude Pro)`,
            monthlySavings: 0, // Educational recommendation
            annualSavings: 0,
            reason: 'For lightweight personal coding or writing tasks, managing raw API keys and tokens adds workflow friction. Moving to a dedicated flat-rate subscription (e.g. Cursor Pro or Claude Pro) provides custom UI enhancements and unlimited chat bounds for a predictable budget.'
          });
        } else if (monthlySpend > 150) {
          // Alert recommendation (doesn't change proposed spend, but useful)
          recommendations.push({
            toolId: apiId,
            toolName: getToolMetadata(apiId).name,
            currentToolAndPlan: `${getToolMetadata(apiId).name} Pay As You Go`,
            recommendedToolAndPlan: 'Unchanged (Add Alerts)',
            currentSetup: `Uncapped API Usage ($${monthlySpend}/mo)`,
            recommendation: 'Configure hard limits and budget alerts in developer console',
            monthlySavings: 0,
            annualSavings: 0,
            reason: 'API consumption is substantial. Without hard spending limits, accidental scripts or runaway execution loops can generate massive, sudden billing surprises. We recommend setting strict daily/monthly quotas in the developer console.'
          });
        }
      }
    }
  });

  // Calculate final savings
  const totalMonthlySavings = Math.max(0, totalCurrentSpend - totalProposedSpend);
  const totalAnnualSavings = totalMonthlySavings * 12;

  return {
    totalCurrentMonthlySpend: totalCurrentSpend,
    totalProposedMonthlySpend: totalProposedSpend,
    totalMonthlySavings,
    totalAnnualSavings,
    recommendations
  };
}
