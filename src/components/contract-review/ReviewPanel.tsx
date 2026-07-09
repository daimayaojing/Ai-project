import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertCircle,
  AlertTriangle,
  CircleDashed,
  CheckCircle,
  Eye,
  Edit2,
  Trash2,
  ChevronRight,
  FileText,
  BarChart3,
  Scale,
} from 'lucide-react';
import type { ComplianceRisk, ModificationSuggestion, ReviewSummary, RiskLevel } from '@/types/contract';
import './index.less'

interface ReviewPanelProps {
  complianceRisks: ComplianceRisk[];
  modificationSuggestions: ModificationSuggestion[];
  reviewSummary: ReviewSummary | null;
  selectedAnnotationId: string | null;
  onAcceptRisk: (riskId: string) => void;
  onIgnoreRisk: (riskId: string) => void;
  onEditRisk: (riskId: string, content: string) => void;
  onAcceptSuggestion: (suggestionId: string) => void;
  onIgnoreSuggestion: (suggestionId: string) => void;
  annoLoading: boolean;
}

const riskLevelConfig: Record<
  RiskLevel,
  { color: string; bgColor: string; icon: React.ElementType; label: string }
> = {
  high: {
    color: '#dc2626',
    bgColor: '#fef2f2',
    icon: AlertCircle,
    label: '高风险',
  },
  medium: {
    color: '#f59e0b',
    bgColor: '#fffbeb',
    icon: AlertTriangle,
    label: '建议修改',
  },
  missing: {
    color: '#6b7280',
    bgColor: '#f3f4f6',
    icon: CircleDashed,
    label: '缺失项',
  },
};

const statusConfig: Record<
  ComplianceRisk['status'],
  { label: string; color: string; bgColor: string }
> = {
  pending: { label: '待处理', color: '#64748b', bgColor: '#f1f5f9' },
  accepted: { label: '已采纳', color: '#10b981', bgColor: '#d1fae5' },
  ignored: { label: '已忽略', color: '#6b7280', bgColor: '#f3f4f6' },
  edited: { label: '已编辑', color: '#3b82f6', bgColor: '#dbeafe' },
};

export function ReviewPanel({
  complianceRisks,
  modificationSuggestions,
  reviewSummary,
  selectedAnnotationId,
  onAcceptRisk,
  onIgnoreRisk,
  onEditRisk,
  onAcceptSuggestion,
  onIgnoreSuggestion,
  annoLoading,
}: ReviewPanelProps) {
  const [editingRiskId, setEditingRiskId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleStartEdit = (risk: ComplianceRisk) => {
    setEditingRiskId(risk.id);
    setEditContent(risk.editedContent || risk.suggestion);
  };

  const handleSaveEdit = () => {
    if (editingRiskId && editContent.trim()) {
      onEditRisk(editingRiskId, editContent.trim());
      setEditingRiskId(null);
      setEditContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingRiskId(null);
    setEditContent('');
  };

  // 根据 selectedAnnotationId 过滤显示的风险
  const filteredRisks = selectedAnnotationId
    ? complianceRisks.filter((r) => r.annotationId === selectedAnnotationId)
    : complianceRisks;

  // 统计各状态数量
  const riskStats = {
    total: complianceRisks.length,
    pending: complianceRisks.filter((r) => r.status === 'pending').length,
    accepted: complianceRisks.filter((r) => r.status === 'accepted').length,
    ignored: complianceRisks.filter((r) => r.status === 'ignored').length,
    edited: complianceRisks.filter((r) => r.status === 'edited').length,
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* 标题栏 */}
      <div className="h-12 px-4 flex items-center justify-between bg-white border-b border-slate-200">
        <h2 className="text-base font-semibold text-[#1e293b]">审阅结果</h2>
        {riskStats.total > 0 && (
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-[#1e3a5f]/10 text-[#1e3a5f]">
              {riskStats.pending} 待处理
            </Badge>
            <Badge variant="secondary" className="bg-[#10b981]/10 text-[#10b981]">
              {riskStats.accepted + riskStats.edited} 已处理
            </Badge>
          </div>
        )}
      </div>

      {/* 折叠面板区 */}
      <ScrollArea className="flex-1 self-auto">
        <div className="p-3">
          <Accordion type="multiple" defaultValue={['risks', 'suggestions', 'summary']} className="space-y-3">
            {/* 合规风险列表 */}
            <AccordionItem value="risks" className="bg-white rounded-lg border border-slate-200 shadow-sm">
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center gap-2 w-full">
                  <AlertCircle className="w-5 h-5 text-[#dc2626]" />
                  <span className="font-medium text-[#1e293b]">合规风险列表</span>
                  <Badge variant="secondary" className="ml-auto bg-slate-100 text-[#64748b]">
                    {filteredRisks.length} 项
                  </Badge>
                </div>
              </AccordionTrigger>
              
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-3">
                  {filteredRisks.length === 0 ? (
                    <div className="text-center py-8 text-[#64748b]">
                      <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">
                        {selectedAnnotationId
                          ? '当前选中条款无风险标注'
                          : '暂无合规风险'}
                      </p>
                    </div>
                  ) : (
                    filteredRisks.map((risk) => {
                      const levelConfig = riskLevelConfig[risk.level];
                      const statusConf = statusConfig[risk.status];
                      const isEditing = editingRiskId === risk.id;

                      return (
                        <div
                          key={risk.id}
                          className={`p-3 rounded-lg border transition-all ${
                            selectedAnnotationId === risk.annotationId
                              ? 'border-[#1e3a5f] ring-1 ring-[#1e3a5f]/20'
                              : 'border-slate-200'
                          }`}
                          style={{ backgroundColor: levelConfig.bgColor }}
                        >
                          {/* 标题行 */}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <levelConfig.icon
                                className="w-4 h-4"
                                style={{ color: levelConfig.color }}
                              />
                              <span className="font-medium text-[#1e293b]">{risk.title}</span>
                            </div>
                            <Badge
                              className="text-xs"
                              style={{
                                backgroundColor: statusConf.bgColor,
                                color: statusConf.color,
                              }}
                            >
                              {statusConf.label}
                            </Badge>
                          </div>

                          {/* 风险说明 */}
                          <p className="text-sm text-[#64748b] mb-2">{risk.description}</p>

                          {/* 法规依据 */}
                          <div className="flex items-start gap-2 mb-2 bg-white/50 rounded p-2">
                            <Scale className="w-4 h-4 text-[#1e3a5f] shrink-0 mt-0.5" />
                            <p className="text-xs text-[#1e293b]">{risk.legalReference}</p>
                          </div>

                          {/* 修改建议 */}
                          {isEditing ? (
                            <div className="space-y-2 mb-3">
                              <Textarea
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                placeholder="输入修改内容..."
                                className="min-h-[80px] bg-white"
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={handleSaveEdit}
                                  className="bg-[#1e3a5f] text-white"
                                >
                                  <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                  保存
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={handleCancelEdit}
                                >
                                  取消
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="mb-3">
                              <p className="text-xs text-[#64748b] mb-1">修改建议：</p>
                              <p className="text-sm text-[#1e293b] bg-white/70 rounded p-2">
                                {risk.editedContent || risk.suggestion}
                              </p>
                            </div>
                          )}

                          {/* 操作按钮 */}
                          {risk.status === 'pending' && !isEditing && (
                            <Separator className="my-2" />
                          )}
                          {risk.status === 'pending' && !isEditing && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => onAcceptRisk(risk.id)}
                                className="bg-[#10b981] text-white hover:bg-[#059669]"
                              >
                                <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                采纳
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onIgnoreRisk(risk.id)}
                                className="text-[#64748b] border-slate-300"
                              >
                                <Eye className="w-3.5 h-3.5 mr-1" />
                                忽略
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleStartEdit(risk)}
                                className="text-[#1e3a5f] border-[#1e3a5f]/30"
                              >
                                <Edit2 className="w-3.5 h-3.5 mr-1" />
                                编辑
                              </Button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 修改建议列表 */}
            <AccordionItem value="suggestions" className="bg-white rounded-lg border border-slate-200 shadow-sm">
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center gap-2 w-full">
                  <Edit2 className="w-5 h-5 text-[#f59e0b]" />
                  <span className="font-medium text-[#1e293b]">修改建议列表</span>
                  <Badge variant="secondary" className="ml-auto bg-slate-100 text-[#64748b]">
                    {modificationSuggestions.length} 项
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-3">
                  {modificationSuggestions.length === 0 ? (
                    <div className="text-center py-8 text-[#64748b]">
                      <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无修改建议</p>
                    </div>
                  ) : (
                    modificationSuggestions.map((suggestion) => {
                      const isAccepted = suggestion.status === 'accepted';
                      const isIgnored = suggestion.status === 'ignored';

                      return (
                        <div
                          key={suggestion.id}
                          className={`p-3 rounded-lg border ${
                            isAccepted
                              ? 'bg-[#d1fae5]/50 border-[#10b981]/30'
                              : isIgnored
                              ? 'bg-slate-100 border-slate-200 opacity-60'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          {/* 原文 */}
                          <div className="mb-2">
                            <p className="text-xs text-[#64748b] mb-1">原文：</p>
                            <p className="text-sm text-[#dc2626] bg-[#fef2f2] rounded p-2 line-through">
                              {suggestion.originalContent}
                            </p>
                          </div>

                          {/* 建议修改 */}
                          <div className="mb-2">
                            <p className="text-xs text-[#64748b] mb-1">建议修改为：</p>
                            <p className="text-sm text-[#10b981] bg-[#d1fae5]/50 rounded p-2">
                              {suggestion.suggestedContent}
                            </p>
                          </div>

                          {/* 修改原因 */}
                          <div className="mb-3 bg-slate-50 rounded p-2">
                            <p className="text-xs text-[#64748b]">
                              <ChevronRight className="w-3.5 h-3.5 inline mr-1" />
                              {suggestion.reason}
                            </p>
                          </div>

                          {/* 操作按钮 */}
                          {suggestion.status === 'pending' && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => onAcceptSuggestion(suggestion.id)}
                                className="bg-[#10b981] text-white hover:bg-[#059669]"
                              >
                                <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                采纳
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onIgnoreSuggestion(suggestion.id)}
                                className="text-[#64748b] border-slate-300"
                              >
                                <Trash2 className="w-3.5 h-3.5 mr-1" />
                                忽略
                              </Button>
                            </div>
                          )}

                          {/* 状态标签 */}
                          {(isAccepted || isIgnored) && (
                            <Badge
                              className={isAccepted ? 'bg-[#10b981] text-white' : 'bg-slate-300 text-white'}
                            >
                              {isAccepted ? '已采纳' : '已忽略'}
                            </Badge>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 审查报告摘要 */}
            <AccordionItem value="summary" className="bg-white rounded-lg border border-slate-200 shadow-sm">
              <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex items-center gap-2 w-full">
                  <BarChart3 className="w-5 h-5 text-[#1e3a5f]" />
                  <span className="font-medium text-[#1e293b]">审查报告摘要</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                {reviewSummary ? (
                  <div className="space-y-4">
                    {/* 合规评分 */}
                    <div className="flex items-center justify-between p-4 bg-[#1e3a5f]/5 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
                          style={{
                            backgroundColor:
                              reviewSummary.complianceScore >= 80
                                ? '#d1fae5'
                                : reviewSummary.complianceScore >= 60
                                ? '#fffbeb'
                                : '#fef2f2',
                            color:
                              reviewSummary.complianceScore >= 80
                                ? '#10b981'
                                : reviewSummary.complianceScore >= 60
                                ? '#f59e0b'
                                : '#dc2626',
                          }}
                        >
                          {reviewSummary.complianceScore}
                        </div>
                        <div>
                          <p className="font-medium text-[#1e293b]">合规评分</p>
                          <p className="text-xs text-[#64748b]">
                            {reviewSummary.complianceScore >= 80
                              ? '合规良好'
                              : reviewSummary.complianceScore >= 60
                              ? '需要改进'
                              : '风险较高'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-[#1e293b]">{reviewSummary.totalRisks}</p>
                        <p className="text-xs text-[#64748b]">风险总数</p>
                      </div>
                    </div>

                    {/* 风险分布 */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 bg-[#fef2f2] rounded-lg text-center">
                        <p className="text-xl font-bold text-[#dc2626]">{reviewSummary.highRisks}</p>
                        <p className="text-xs text-[#64748b]">高风险</p>
                      </div>
                      <div className="p-3 bg-[#fffbeb] rounded-lg text-center">
                        <p className="text-xl font-bold text-[#f59e0b]">{reviewSummary.mediumRisks}</p>
                        <p className="text-xs text-[#64748b]">建议修改</p>
                      </div>
                      <div className="p-3 bg-[#f3f4f6] rounded-lg text-center">
                        <p className="text-xl font-bold text-[#6b7280]">{reviewSummary.missingItems}</p>
                        <p className="text-xs text-[#64748b]">缺失项</p>
                      </div>
                    </div>

                    {/* 关键发现 */}
                    <div>
                      <p className="text-sm font-medium text-[#1e293b] mb-2">关键发现</p>
                      <ul className="space-y-1.5">
                        {reviewSummary.keyFindings.map((finding, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-sm text-[#64748b]"
                          >
                            <ChevronRight className="w-4 h-4 text-[#1e3a5f] shrink-0 mt-0.5" />
                            {finding}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* 建议 */}
                    <div>
                      <p className="text-sm font-medium text-[#1e293b] mb-2">改进建议</p>
                      <ul className="space-y-1.5">
                        {reviewSummary.recommendations.map((rec, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-sm text-[#64748b]"
                          >
                            <CheckCircle className="w-4 h-4 text-[#10b981] shrink-0 mt-0.5" />
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-[#64748b]">
                    <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">上传合同后生成审查报告</p>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </ScrollArea>
    </div>
  );
}