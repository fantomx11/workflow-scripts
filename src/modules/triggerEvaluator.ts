import { Estimate } from '../classes/Estimate';
import { CustomTrigger, FilterCondition, FilterGroupNode } from '../classes/Trigger';

function parseDateValue(val: string): Date | null {
  if (!val) return null;
  const trimmed = val.trim().toLowerCase();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (trimmed === 'today') return today;

  // Match expressions like "today - 2" or "today + 5"
  const match = trimmed.match(/^today\s*([+-])\s*(\d+)$/);
  if (match) {
    const op = match[1];
    const days = parseInt(match[2], 10);
    const resultDate = new Date(today);
    if (op === '-') {
      resultDate.setDate(today.getDate() - days);
    } else {
      resultDate.setDate(today.getDate() + days);
    }
    return resultDate;
  }

  const parsed = new Date(val);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function evaluateCondition(est: Estimate, cond: FilterCondition): boolean {
  if(est.deleted) return false;

  // Retrieve property dynamically from estimate instance
  let rawVal: any;
  if (cond.field === 'phase') {
    rawVal = est.phase?.label || est.phase;
  } else if (cond.field === 'aging') {
    rawVal = est.aging;
  } else {
    rawVal = (est as Record<string, any>)[cond.field];

    if (rawVal === undefined) {
      rawVal = est.job?.[cond.field];
    }
  }
  const targetVal = cond.value;

  if (rawVal === undefined || rawVal === null) return false;

  // Handle date comparisons
  const rawDate = parseDateValue(String(rawVal));
  const targetDate = parseDateValue(String(targetVal));

  if (rawDate && targetDate) {
    switch (cond.operator) {
      case 'Equals': return rawDate.getTime() === targetDate.getTime();
      case 'NotEqualTo': return rawDate.getTime() !== targetDate.getTime();
      case 'GreaterThan': return rawDate.getTime() > targetDate.getTime();
      case 'LessThan': return rawDate.getTime() < targetDate.getTime();
      default: return false;
    }
  }

  // Handle numeric comparisons
  const numRaw = Number(rawVal);
  const numTarget = Number(targetVal);
  if (!isNaN(numRaw) && !isNaN(numTarget) && typeof targetVal !== 'string') {
    switch (cond.operator) {
      case 'Equals': return numRaw === numTarget;
      case 'NotEqualTo': return numRaw !== numTarget;
      case 'GreaterThan': return numRaw > numTarget;
      case 'LessThan': return numRaw < numTarget;
      default: return false;
    }
  }

  // Handle string comparisons
  const strRaw = String(rawVal).toLowerCase();
  const strTarget = String(targetVal).toLowerCase();

  switch (cond.operator) {
    case 'Equals': return strRaw === strTarget;
    case 'NotEqualTo': return strRaw !== strTarget;
    case 'Contains': return strRaw.includes(strTarget);
    case 'StartsWith': return strRaw.startsWith(strTarget);
    case 'EndsWith': return strRaw.endsWith(strTarget);
    default: return false;
  }
}

export function evaluateRuleNode(est: Estimate, node: FilterGroupNode | FilterCondition): boolean {
  if (node.type === 'condition') {
    return evaluateCondition(est, node);
  }

  if (!node.children || node.children.length === 0) return true;

  if (node.logic === 'AND') {
    return node.children.every(child => evaluateRuleNode(est, child));
  } else {
    return node.children.some(child => evaluateRuleNode(est, child));
  }
}

export function getActiveTriggersForEstimate(est: Estimate, triggers: CustomTrigger[]): CustomTrigger[] {
  return triggers.filter(trigger => trigger.enabled && evaluateRuleNode(est, trigger.rule));
}