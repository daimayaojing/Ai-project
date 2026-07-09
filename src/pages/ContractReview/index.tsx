import React, { useState, useCallback } from 'react';
import { Toolbar, ContractDocument, ReviewPanel, AIChat } from '@/components/contract-review';
import type {
  ContractType,
  ReviewDimensions,
  RevisionMode,
  RiskAnnotation,
  ComplianceRisk,
  ModificationSuggestion,
  ReviewSummary,
  ChatMessage,
} from '@/types/contract';
import { uploadAPI, reviewAPI } from '@/models/request';
import { Button } from "@/components/ui/button";




// Mock数据 - 审查摘要
const mockReviewSummary: ReviewSummary = {
  totalRisks: 4,
  highRisks: 1,
  mediumRisks: 2,
  missingItems: 1,
  complianceScore: 68,
  keyFindings: [
    '管理费率高于市场平均水平，可能影响投资者收益',
    '风险揭示条款缺乏量化指标，不符合监管要求',
    '合同变更条款缺少投资者保护机制',
    '争议解决条款不完整，可能引发法律风险',
  ],
  recommendations: [
    '调整管理费率至合理区间，增加业绩报酬机制',
    '补充风险量化指标和历史业绩数据',
    '增加投资者权益保护和异议处理条款',
    '明确争议解决方式和管辖法院',
  ],
};

export default function ContractReviewPage() {
  // 工具栏状态
  const [contractType, setContractType] = useState<ContractType>('fund-risk');
  const [reviewDimensions, setReviewDimensions] = useState<ReviewDimensions>({
    legal_compliance: true,
    clause_completeness: true,
    expression_consistency: true,
    risk_clauses: true,
  });
  const [revisionMode, setRevisionMode] = useState<RevisionMode>('original');

  // 文档状态
  const [documentName, setDocumentName] = useState<string | null>('');
  const [documentContent, setDocumentContent] = useState('');
  const [annotations, setAnnotations] = useState<RiskAnnotation[]>([]);

  // 审阅状态
  const [complianceRisks, setComplianceRisks] = useState<ComplianceRisk[]>([]);
  const [suggestions, setSuggestions] = useState<ModificationSuggestion[]>([]);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const [annoLoading, setAnnoLoading] = useState(false);

  // AI对话状态
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);


  // 获取选中的标注详情
  const selectedAnnotation = annotations.find((a) => a.id === selectedAnnotationId) || null;



  // 文件解析
  const reviewHandler = async () => {
    const annData = []
    const modificationData = []
    const dimensions = Object.keys(reviewDimensions).filter(key => reviewDimensions[key]);
    const result = await reviewAPI({ contract_type: contractType, review_dimensions: dimensions });
    setAnnoLoading(true)
    if (!result.ok) throw new Error('上传失败');
    // 处理流式响应
    const reader = result.body.getReader();
    const decoder = new TextDecoder('utf-8');
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const data = decoder.decode(value, { stream: true });
      const reponseData = JSON.parse(data)
      const finalData = JSON.parse(reponseData.data)
      if (finalData.type === 'annotation') {
         setAnnoLoading(false)
        annData.push(finalData)
      }
      if (finalData.type === 'modification') {
        modificationData.push(finalData)
      }
      setAnnotations([...annData])
      setSuggestions([...modificationData])
      const complianceRisks: ComplianceRisk[] = annData.map((anno) => ({
        id: `risk-${anno.id}`,
        annotationId: anno.id,
        level: anno.level,
        title: anno.level === 'high' ? '管理费率超标风险' :
          anno.level === 'missing' ? '条款缺失' : '表述不完善',
        description: anno.description,
        legalReference: anno.legalReference,
        suggestion: anno.suggestion,
        status: 'pending',
      }));
      setComplianceRisks(complianceRisks);
      console.log('收到数据:', reponseData, reponseData.data);
      console.log('最终数据:', JSON.parse(reponseData.data));

    }
  }
  const handleClick = () => {
 
  }

  // 文件上传
  const uploadHandle = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const result = await uploadAPI(formData);
    console.log('上传结果:', result, result?.content);
    setDocumentContent(result?.content || '');
    reviewHandler()
  };
  // 处理文件上传
  const handleFileUpload = useCallback((file: File) => {
    setDocumentName(file.name);
    console.log('文件上传:', file);
    uploadHandle(file)
  }, []);

  // 清除文档
  const handleClearDocument = useCallback(() => {
    setDocumentName(null);
    setDocumentContent('');
    setAnnotations([]);
    setComplianceRisks([]);
    setSuggestions([]);
    setSelectedAnnotationId(null);
    setChatMessages([]);
  }, []);

  // 处理标注选择
  const handleAnnotationSelect = useCallback((annotationId: string) => {
    setSelectedAnnotationId(annotationId);
  }, []);

  // 处理风险采纳
  const handleAcceptRisk = useCallback((riskId: string) => {
    setComplianceRisks((prev) =>
      prev.map((risk) =>
        risk.id === riskId ? { ...risk, status: 'accepted' as const } : risk
      )
    );
  }, []);

  // 处理风险忽略
  const handleIgnoreRisk = useCallback((riskId: string) => {
    setComplianceRisks((prev) =>
      prev.map((risk) =>
        risk.id === riskId ? { ...risk, status: 'ignored' as const } : risk
      )
    );
  }, []);

  // 处理风险编辑
  const handleEditRisk = useCallback((riskId: string, content: string) => {
    setComplianceRisks((prev) =>
      prev.map((risk) =>
        risk.id === riskId ? { ...risk, status: 'edited' as const, editedContent: content } : risk
      )
    );
  }, []);

  // 处理建议采纳
  const handleAcceptSuggestion = useCallback((suggestionId: string) => {
    setSuggestions((prev) =>
      prev.map((sug) =>
        sug.id === suggestionId ? { ...sug, status: 'accepted' as const } : sug
      )
    );
  }, []);

  // 处理建议忽略
  const handleIgnoreSuggestion = useCallback((suggestionId: string) => {
    setSuggestions((prev) =>
      prev.map((sug) =>
        sug.id === suggestionId ? { ...sug, status: 'ignored' as const } : sug
      )
    );
  }, []);

  // 处理导出
  const handleExport = useCallback(() => {
    // Mock导出功能
    const report = {
      contractType,
      reviewDimensions,
      summary: mockReviewSummary,
      risks: complianceRisks,
      suggestions: suggestions,
      exportTime: new Date().toISOString(),
    };
    console.log('Export report:', report);
    alert('审查报告已导出');
  }, [contractType, reviewDimensions, complianceRisks, suggestions]);

  // 处理AI对话发送
  const handleSendMessage = useCallback((content: string, contextClause?: string) => {
    // 添加用户消息
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content,
      contextClause,
      timestamp: new Date(),
    };
    setChatMessages((prev) => [...prev, userMessage]);
    setIsChatLoading(true);

    // Mock AI响应
    setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: generateMockAIResponse(content, selectedAnnotation),
        contextClause,
        timestamp: new Date(),
      };
      setChatMessages((prev) => [...prev, assistantMessage]);
      setIsChatLoading(false);
    }, 1000);
  }, [selectedAnnotation]);

  // 清除对话
  const handleClearChat = useCallback(() => {
    setChatMessages([]);
  }, []);
//  console.log('contractType:', annotations);
  return (
    <div className="h-screen flex flex-col bg-slate-100">
      {/* 顶部工具栏 */}
      <Toolbar
        contractType={contractType}
        onContractTypeChange={setContractType}
        reviewDimensions={reviewDimensions}
        onReviewDimensionsChange={setReviewDimensions}
        revisionMode={revisionMode}
        onRevisionModeChange={setRevisionMode}
        onExport={handleExport}
      />
      <Button onClick={handleClick}>数据按钮</Button>
      {/* 三栏内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧合同原文区 */}
        <div className="w-[35%] min-w-[320px] max-w-[500px] hidden md:block">
          <ContractDocument
            documentName={documentName}
            documentContent={documentContent}
            annotations={annotations}
            selectedAnnotationId={selectedAnnotationId}
            onAnnotationSelect={handleAnnotationSelect}
            onFileUpload={handleFileUpload}
            onClearDocument={handleClearDocument}
          />
        </div>

        {/* 中间审阅结果面板 */}
        <div className="w-[35%] min-w-[320px] max-w-[500px] hidden lg:block">
          <ReviewPanel
            complianceRisks={complianceRisks}
            modificationSuggestions={suggestions}
            reviewSummary={mockReviewSummary}
            selectedAnnotationId={selectedAnnotationId}
            onAcceptRisk={handleAcceptRisk}
            onIgnoreRisk={handleIgnoreRisk}
            onEditRisk={handleEditRisk}
            onAcceptSuggestion={handleAcceptSuggestion}
            onIgnoreSuggestion={handleIgnoreSuggestion}
            annoLoading={annoLoading}
          />
        </div>

        {/* 右侧AI对话区 */}
        <div className="flex-1 min-w-[280px]">
          <AIChat
            messages={chatMessages}
            selectedAnnotation={selectedAnnotation}
            onSendMessage={handleSendMessage}
            onClearChat={handleClearChat}
            isLoading={isChatLoading}
          />
        </div>
      </div>

      {/* 移动端提示 */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1e3a5f] text-white p-4 text-center text-sm">
        请使用桌面浏览器获得完整的三栏布局体验
      </div>
    </div>
  );
}

// Mock AI响应生成函数
function generateMockAIResponse(question: string, annotation: RiskAnnotation | null): string {
  if (!annotation) {
    return `您好！我是AI合规审查助手。请点击左侧合同条款中的风险标注，我可以针对具体条款为您提供详细的合规分析和修改建议。`;
  }

  const questionLower = question.toLowerCase();

  if (questionLower.includes('风险') || questionLower.includes('问题')) {
    return `关于该条款的风险分析：

**主要风险点：**
${annotation.description}

**风险等级：** ${annotation.level === 'high' ? '高风险 - 需立即整改' : annotation.level === 'medium' ? '中风险 - 建议修改' : '缺失项 - 需补充'}

**潜在影响：**
该问题可能导致合同在监管审查时被要求整改，甚至影响产品备案进度。建议尽快处理。`;
  }

  if (questionLower.includes('修改') || questionLower.includes('建议')) {
    return `**修改建议：**

${annotation.suggestion}

**修改理由：**
该修改符合监管要求，能够有效降低合规风险，保护投资者权益。

**修改后的效果：**
修改后将使该条款更加完善，符合《${annotation.legalReference.split(':')[0]}》的相关规定。`;
  }

  if (questionLower.includes('法规') || questionLower.includes('依据')) {
    return `**法规依据：**

${annotation.legalReference}

**监管要点：**
监管机构在审查合同时会重点关注此类条款的合规性，确保投资者权益得到充分保护。

**合规建议：**
请务必参照上述法规要求，对相关条款进行完善。`;
  }

  if (questionLower.includes('规避') || questionLower.includes('避免')) {
    return `**风险规避方案：**

1. **立即整改**：根据修改建议对条款进行调整
2. **补充材料**：准备相关说明文件，解释修改原因
3. **持续监控**：建立定期审查机制，确保持续合规

**最佳实践：**
建议在合同修改后，进行内部合规审查，并保留修改记录以备监管查验。`;
  }

  return `针对您选中的条款（"${annotation.content.substring(0, 30)}..."），我可以提供以下分析：

**风险类型：** ${annotation.level === 'high' ? '高风险' : annotation.level === 'medium' ? '建议修改' : '缺失项'}
**问题描述：** ${annotation.description}
**法规依据：** ${annotation.legalReference.split(':')[0]}
**修改建议：** ${annotation.suggestion.substring(0, 50)}...

请问您需要了解更多细节吗？`;
}