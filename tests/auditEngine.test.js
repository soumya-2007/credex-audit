import { describe, it, expect } from 'vitest';
import { runAudit } from '../lib/auditEngine';

describe('AI Spend Audit Engine', () => {
  it('should optimize ChatGPT Team for a solo user', () => {
    const input = {
      teamSize: 1,
      primaryUseCase: 'coding',
      tools: {
        chatgpt: { plan: 'team', monthlySpend: 60, seats: 1 } // ChatGPT Team has 2-seat min, so user pays $60
      }
    };
    
    const result = runAudit(input);
    expect(result.totalCurrentMonthlySpend).toBe(60);
    expect(result.totalProposedMonthlySpend).toBe(20); // ChatGPT Plus is $20
    expect(result.totalMonthlySavings).toBe(40);
    expect(result.totalAnnualSavings).toBe(480);
    expect(result.recommendations.length).toBe(1);
    expect(result.recommendations[0].recommendation).toBe('Downgrade to ChatGPT Plus');
  });

  it('should optimize Claude Team for a team smaller than 5', () => {
    const input = {
      teamSize: 3,
      primaryUseCase: 'mixed',
      tools: {
        claude: { plan: 'team', monthlySpend: 150, seats: 3 } // Claude Team is min 5 seats, so user pays $150
      }
    };

    const result = runAudit(input);
    expect(result.totalCurrentMonthlySpend).toBe(150);
    expect(result.totalProposedMonthlySpend).toBe(60); // 3 seats of Claude Pro = $60
    expect(result.totalMonthlySavings).toBe(90);
    expect(result.totalAnnualSavings).toBe(1080);
  });

  it('should flag coding tool redundancy (Cursor + GitHub Copilot)', () => {
    const input = {
      teamSize: 5,
      primaryUseCase: 'coding',
      tools: {
        cursor: { plan: 'business', monthlySpend: 200, seats: 5 },
        copilot: { plan: 'business', monthlySpend: 95, seats: 5 }
      }
    };

    const result = runAudit(input);
    // Cursor: no individual downgrade since seats = 5.
    // Copilot: no individual downgrade since seats = 5.
    // Cross-tool redundancy should trigger.
    const crossRec = result.recommendations.find(r => r.toolId === 'cross_coding');
    expect(crossRec).toBeDefined();
    expect(crossRec.monthlySavings).toBe(95); // Savings should equal the redundant tool (Copilot)
    expect(result.totalMonthlySavings).toBe(95);
  });

  it('should advise on high API usage without changing spend directly', () => {
    const input = {
      teamSize: 2,
      primaryUseCase: 'coding',
      tools: {
        openai: { plan: 'pay_as_you_go', monthlySpend: 250, seats: 1 }
      }
    };

    const result = runAudit(input);
    expect(result.totalCurrentMonthlySpend).toBe(250);
    expect(result.totalProposedMonthlySpend).toBe(250); // no direct savings, it is an advisory recommendation
    expect(result.totalMonthlySavings).toBe(0);
    expect(result.recommendations.length).toBe(1);
    expect(result.recommendations[0].recommendation).toBe('Configure hard limits and budget alerts in developer console');
  });
});
