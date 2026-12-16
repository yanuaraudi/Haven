import type { AuditIssue, AuditReport, VaultItem } from '../types/vault';
import { evaluatePasswordStrength } from './password';

export function runSecurityAudit(items: VaultItem[]): AuditReport {
  const activeItems = items.filter((item) => !item.archived);
  const issues: AuditIssue[] = [];
  const passwordCounts = new Map<string, number>();

  for (const item of activeItems) {
    if (item.type_id !== 'secure_note' && item.type_id !== 'credit_card' && item.password) {
      passwordCounts.set(item.password, (passwordCounts.get(item.password) || 0) + 1);
    }
  }

  let penalty = 0;

  for (const item of activeItems) {
    if (item.type_id === 'secure_note' || item.type_id === 'credit_card') continue;

    if (!item.password) {
      issues.push({
        itemId: item.id,
        title: item.title,
        reason: 'Missing password credential',
        severity: 'warning',
      });
      penalty += 5;
      continue;
    }

    const strength = evaluatePasswordStrength(item.password);
    if (strength.score <= 2 || item.password.length < 10) {
      issues.push({
        itemId: item.id,
        title: item.title,
        reason: `Weak password (${item.password.length} chars, ${strength.label})`,
        severity: 'danger',
      });
      penalty += 15;
    }

    if ((passwordCounts.get(item.password) || 0) > 1) {
      issues.push({
        itemId: item.id,
        title: item.title,
        reason: 'Password is reused across multiple vault items',
        severity: 'danger',
      });
      penalty += 12;
    }
  }

  if (activeItems.length === 0) {
    return {
      score: 100,
      title: 'Vault is Empty',
      description: 'Add credentials to begin live security health analysis.',
      issues: [],
    };
  }

  const score = Math.max(0, Math.min(100, 100 - penalty));
  let title = 'Excellent Vault Health';
  let description = 'No weak or reused passwords detected across your active items.';

  if (score < 60) {
    title = 'Action Recommended';
    description = `Found ${issues.length} credential issue${issues.length === 1 ? '' : 's'} that should be strengthened.`;
  } else if (score < 90) {
    title = 'Good Vault Health';
    description = `Found ${issues.length} minor issue${issues.length === 1 ? '' : 's'} to review.`;
  }

  return { score, title, description, issues };
}
