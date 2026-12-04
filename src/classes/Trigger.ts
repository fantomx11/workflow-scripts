export type LogicalOperator = 'AND' | 'OR';
export type ComparisonOperator = 
  | 'Equals' 
  | 'NotEqualTo' 
  | 'GreaterThan' 
  | 'LessThan' 
  | 'Contains' 
  | 'StartsWith' 
  | 'EndsWith';

export interface FilterCondition {
  id: string;
  type: 'condition';
  field: string;
  operator: ComparisonOperator;
  value: string | number;
}

export interface FilterGroupNode {
  id: string;
  type: 'group';
  logic: LogicalOperator;
  children: (FilterCondition | FilterGroupNode)[];
}

export type TriggerRule = FilterGroupNode;

export interface CustomTrigger {
  id: string;
  name: string;
  rule: TriggerRule;
  enabled: boolean;
}