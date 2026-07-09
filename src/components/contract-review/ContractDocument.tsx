import React, { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Upload,
  FileText,
  File,
  AlertCircle,
  AlertTriangle,
  CircleDashed,
  X,
} from 'lucide-react';
import type { RiskAnnotation, RiskLevel } from '@/types/contract';
import './index.less'

interface ContractDocumentProps {
  documentName: string | null;
  documentContent: string;
  annotations: RiskAnnotation[];
  selectedAnnotationId: string | null;
  onAnnotationSelect: (annotationId: string) => void;
  onFileUpload: (file: File) => void;
  onClearDocument: () => void;
}

const riskLevelConfig: Record<
  RiskLevel,
  { color: string; bgColor: string; borderColor: string; icon: React.ElementType; label: string }
> = {
  high: {
    color: '#dc2626',
    bgColor: '#fef2f2',
    borderColor: '#fca5a5',
    icon: AlertCircle,
    label: '高风险',
  },
  medium: {
    color: '#f59e0b',
    bgColor: '#fffbeb',
    borderColor: '#fcd34d',
    icon: AlertTriangle,
    label: '建议修改',
  },
  missing: {
    color: '#6b7280',
    bgColor: '#f3f4f6',
    borderColor: '#d1d5db',
    icon: CircleDashed,
    label: '缺失项',
  },
};

export function ContractDocument({
  documentName,
  documentContent,
  annotations,
  selectedAnnotationId,
  onAnnotationSelect,
  onFileUpload,
  onClearDocument,
}: ContractDocumentProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        const file = files[0];
        if (file.type === 'application/pdf' || file.type.includes('word')) {
          onFileUpload(file);
        }
      }
    },
    [onFileUpload]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      console.log('files', files);
      if (files && files.length > 0) {
        onFileUpload(files[0]);
      }
    },
    [onFileUpload]
  );

  // 将内容按段落分割并渲染，同时标注风险
  const renderContentWithAnnotations = () => {
    if (!documentContent) return null;
    console.log('documentContent', documentContent, annotations);
    const lines = documentContent.split('\n');
    const annotationMap = new Map<string, RiskAnnotation[]>();

    // 按段落ID分组标注
    annotations.forEach((annotation) => {
      const key = annotation.paragraphId;
      if (!annotationMap.has(key)) {
        annotationMap.set(key, []);
      }
      annotationMap.get(key)?.push(annotation);
    });

    return lines.map((line, index) => {
      const paragraphId = `para-${index}`;
      const paraAnnotations = annotationMap.get(paragraphId) || [];
      console.log('paraAnnotations', paragraphId, annotationMap);
      const hasAnnotation = paraAnnotations.length > 0;
      const primaryAnnotation = paraAnnotations[0];
      const isSelected = primaryAnnotation?.id === selectedAnnotationId;

      if (hasAnnotation && primaryAnnotation) {
        const config = riskLevelConfig[primaryAnnotation.level];
        return (
          <div
            key={paragraphId}
            className={`relative p-2 rounded-md mb-2 cursor-pointer transition-all ${
              isSelected ? 'ring-2 ring-offset-1' : ''
            }`}
            style={{
              backgroundColor: config.bgColor,
              borderColor: isSelected ? config.color : config.borderColor,
              borderLeftWidth: '3px',
              borderLeftColor: config.color,
              borderWidth: isSelected ? '2px' : '1px',
            }}
            onClick={() => onAnnotationSelect(primaryAnnotation.id)}
          >
            {/* 标注标签 */}
            <div className="absolute -top-2 left-2 flex gap-1">
              {paraAnnotations.map((annotation) => {
                const annoConfig = riskLevelConfig[annotation.level];
                return (
                  <Badge
                    key={annotation.id}
                    className="text-xs px-1.5 py-0.5"
                    style={{
                      backgroundColor: annoConfig.color,
                      color: 'white',
                    }}
                  >
                    <annoConfig.icon className="w-3 h-3 mr-1" />
                    {annoConfig.label}
                  </Badge>
                );
              })}
            </div>

            {/* 内容 */}
            <p className="text-sm text-[#1e293b] leading-relaxed">{line}</p>

            {/* 选中指示器 */}
            {isSelected && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <div
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: config.color }}
                />
              </div>
            )}
          </div>
        );
      }

      return (
        <p key={paragraphId} className="text-sm text-[#1e293b] leading-relaxed mb-2 p-2">
          {line}
        </p>
      );
    });
  };

  // 统计各风险等级数量
  const riskStats = {
    high: annotations.filter((a) => a.level === 'high').length,
    medium: annotations.filter((a) => a.level === 'medium').length,
    missing: annotations.filter((a) => a.level === 'missing').length,
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-slate-200">
      {/* 标题栏 */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-slate-200">
        <h2 className="text-base font-semibold text-[#1e293b]">合同原文</h2>
        {documentName && (
          <Button variant="ghost" size="sm" onClick={onClearDocument} className="text-[#64748b]">
            <X className="w-4 h-4" />
            清除
          </Button>
        )}
      </div>

      {/* 文件信息 */}
      {documentName && (
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <File className="w-5 h-5 text-[#1e3a5f]" />
            <span className="text-sm font-medium text-[#1e293b]">{documentName}</span>
          </div>
          {/* 风险统计 */}
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-[#dc2626]" />
              <span className="text-xs text-[#64748b]">高风险 {riskStats.high}</span>
            </div>
            <div className="flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-[#f59e0b]" />
              <span className="text-xs text-[#64748b]">建议修改 {riskStats.medium}</span>
            </div>
            <div className="flex items-center gap-1">
              <CircleDashed className="w-3.5 h-3.5 text-[#6b7280]" />
              <span className="text-xs text-[#64748b]">缺失项 {riskStats.missing}</span>
            </div>
          </div>
        </div>
      )}

      {/* 内容区 */}
      <ScrollArea className="flex-1 self-auto">
        <div className="p-4">
          {documentContent ? (
            renderContentWithAnnotations()
          ) : (
            /* 上传区域 */
            <div
              className={`h-full min-h-[400px] flex flex-col items-center justify-center gap-4 rounded-lg border-2 transition-all ${
                isDragging
                  ? 'border-[#1e3a5f] bg-[#1e3a5f]/5'
                  : 'border-dashed border-slate-300 bg-slate-50'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                <Upload className="w-8 h-8 text-[#64748b]" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-[#1e293b]">上传合同文件</p>
                <p className="text-xs text-[#64748b] mt-1">支持 PDF、Word 格式</p>
              </div>
              <div className="flex gap-2">
                <label htmlFor="file-upload">
                  <Button
                    asChild
                    className="bg-[#1e3a5f] text-white hover:bg-[#2c4f7c] cursor-pointer"
                  >
                    <span>
                      <FileText className="w-4 h-4 mr-2" />
                      选择文件
                    </span>
                  </Button>
                </label>
                <input
                  id="file-upload"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={handleFileInput}
                />
              </div>
              <p className="text-xs text-[#64748b]">或拖拽文件到此处</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}