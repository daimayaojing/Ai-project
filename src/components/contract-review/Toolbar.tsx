import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Download,
  FileText,
  Scale,
  CheckSquare,
  AlignLeft,
  AlertTriangle,
} from 'lucide-react';
import type { ContractType, RevisionMode, ReviewDimensions } from '@/types/contract';

interface ToolbarProps {
  contractType: ContractType;
  onContractTypeChange: (type: ContractType) => void;
  reviewDimensions: ReviewDimensions;
  onReviewDimensionsChange: (dimensions: ReviewDimensions) => void;
  revisionMode: RevisionMode;
  onRevisionModeChange: (mode: RevisionMode) => void;
  onExport: () => void;
}

const contractTypeOptions = [
  { value: 'fund-risk', label: '基金风险合同', icon: FileText },
  { value: 'insurance-claim', label: '保险理赔合同', icon: Scale },
];

const revisionModeOptions = [
  { value: 'original', label: '原文' },
  { value: 'compare', label: '修订对比' },
  { value: 'final', label: '最终稿' },
];

const reviewDimensionOptions = [
  { key: 'legalCompliance', label: '法规合规', icon: Scale },
  { key: 'clauseCompleteness', label: '条款完整性', icon: CheckSquare },
  { key: 'expressionConsistency', label: '表述一致性', icon: AlignLeft },
  { key: 'riskClauses', label: '风险条款', icon: AlertTriangle },
];

export function Toolbar({
  contractType,
  onContractTypeChange,
  reviewDimensions,
  onReviewDimensionsChange,
  revisionMode,
  onRevisionModeChange,
  onExport,
}: ToolbarProps) {
  const handleDimensionChange = (key: keyof ReviewDimensions, checked: boolean) => {
    onReviewDimensionsChange({
      ...reviewDimensions,
      [key]: checked,
    });
  };

  const activeDimensionsCount = Object.values(reviewDimensions).filter(Boolean).length;

  return (
    <div className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-4">
      {/* Logo & 标题 */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#1e3a5f] flex items-center justify-center">
          <Scale className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-lg font-semibold text-[#1e293b]">AI合同合规审查系统</h1>
      </div>

      {/* 工具区 */}
      <div className="flex items-center gap-6">
        {/* 合同类型选择 */}
        <div className="flex items-center gap-2">
          <Label className="text-sm text-[#64748b] whitespace-nowrap">合同类型</Label>
          <Select value={contractType} onValueChange={(v) => onContractTypeChange(v as ContractType)}>
            <SelectTrigger className="w-[160px] bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {contractTypeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <option.icon className="w-4 h-4" />
                    <span>{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 审查维度勾选 */}
        <div className="flex items-center gap-2">
          <Label className="text-sm text-[#64748b] whitespace-nowrap">审查维度</Label>
          <div className="flex items-center gap-3">
            {reviewDimensionOptions.map((option) => (
              <div key={option.key} className="flex items-center gap-1.5">
                <Checkbox
                  id={option.key}
                  checked={reviewDimensions[option.key as keyof ReviewDimensions]}
                  onCheckedChange={(checked) =>
                    handleDimensionChange(option.key as keyof ReviewDimensions, checked as boolean)
                  }
                  className="data-[state=checked]:bg-[#1e3a5f] data-[state=checked]:border-[#1e3a5f]"
                />
                <Label
                  htmlFor={option.key}
                  className="text-sm text-[#1e293b] cursor-pointer whitespace-nowrap"
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </div>
          {activeDimensionsCount > 0 && (
            <Badge variant="secondary" className="bg-[#1e3a5f]/10 text-[#1e3a5f]">
              {activeDimensionsCount}项
            </Badge>
          )}
        </div>

        {/* 修订模式切换 */}
        <div className="flex items-center gap-2">
          <Label className="text-sm text-[#64748b] whitespace-nowrap">修订模式</Label>
          <div className="flex items-center bg-slate-100 rounded-md p-1">
            {revisionModeOptions.map((option) => (
              <Button
                key={option.value}
                variant={revisionMode === option.value ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onRevisionModeChange(option.value as RevisionMode)}
                className={
                  revisionMode === option.value
                    ? 'bg-[#1e3a5f] text-white hover:bg-[#2c4f7c]'
                    : 'text-[#64748b] hover:text-[#1e293b] hover:bg-transparent'
                }
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>

        {/* 导出按钮 */}
        <Button
          onClick={onExport}
          className="bg-[#1e3a5f] text-white hover:bg-[#2c4f7c] gap-2"
        >
          <Download className="w-4 h-4" />
          导出报告
        </Button>
      </div>
    </div>
  );
}