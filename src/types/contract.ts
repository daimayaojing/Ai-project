// 合同审查应用类型定义

// 风险等级类型
export type RiskLevel = 'high' | 'medium' | 'missing';

// 合同类型
export type ContractType = 'fund-risk' | 'insurance-claim';

// 修订模式
export type RevisionMode = 'original' | 'compare' | 'final';

// 审查维度
export interface ReviewDimensions {
  legal_compliance: boolean; // 法规合规
  clause_completeness: boolean; // 条款完整性
  expression_consistency: boolean; // 表述一致性
  risk_clauses: boolean; // 风险条款
}

// 风险标注段落
export interface RiskAnnotation {
  id: string;
  paragraphId: string;
  level: RiskLevel;
  content: string;
  description: string;
  legalReference: string;
  suggestion: string;
  lineStart: number;
  lineEnd: number;
}

// 合规风险项
export interface ComplianceRisk {
  id: string;
  annotationId: string;
  level: RiskLevel;
  title: string;
  description: string;
  legalReference: string;
  suggestion: string;
  status: 'pending' | 'accepted' | 'ignored' | 'edited';
  editedContent?: string;
}

// 修改建议项
export interface ModificationSuggestion {
  id: string;
  originalContent: string;
  suggestedContent: string;
  reason: string;
  status: 'pending' | 'accepted' | 'ignored';
}

// 审查报告摘要
export interface ReviewSummary {
  totalRisks: number;
  highRisks: number;
  mediumRisks: number;
  missingItems: number;
  complianceScore: number;
  keyFindings: string[];
  recommendations: string[];
}

// AI对话消息
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contextClause?: string;
  timestamp: Date;
}

// 合同文档
export interface ContractDocument {
  id: string;
  name: string;
  type: ContractType;
  content: string;
  annotations: RiskAnnotation[];
  uploadTime: Date;
}