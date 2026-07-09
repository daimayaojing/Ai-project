import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  MessageSquare,
  Send,
  Bot,
  User,
  Lock,
  Copy,
  RefreshCw,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import type { ChatMessage, RiskAnnotation } from '../../types/contract';

interface AIChatProps {
  messages: ChatMessage[];
  selectedAnnotation: RiskAnnotation | null;
  onSendMessage: (content: string, contextClause?: string) => void;
  onClearChat: () => void;
  isLoading?: boolean;
}

// 预设的快捷问题
const quickQuestions = [
  '这条条款存在哪些合规风险？',
  '请提供修改建议',
  '相关法规依据是什么？',
  '如何规避此风险？',
];

export function AIChat({
  messages,
  selectedAnnotation,
  onSendMessage,
  onClearChat,
  isLoading = false,
}: AIChatProps) {
  const [inputValue, setInputValue] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 自动滚动到最新消息
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // 处理发送消息
  const handleSend = () => {
    if (!inputValue.trim() || isLoading) return;

    const contextClause = selectedAnnotation?.content;
    onSendMessage(inputValue.trim(), contextClause);
    setInputValue('');
  };

  // 处理快捷问题点击
  const handleQuickQuestion = (question: string) => {
    if (isLoading) return;
    const contextClause = selectedAnnotation?.content;
    onSendMessage(question, contextClause);
  };

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 复制消息内容
  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-slate-200">
      {/* 标题栏 */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-[#1e3a5f]" />
          <h2 className="text-base font-semibold text-[#1e293b]">AI 助手</h2>
        </div>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearChat}
            className="text-[#64748b]"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* 上下文锁定指示器 */}
      {selectedAnnotation && (
        <div className="px-4 py-2 bg-[#1e3a5f]/5 border-b border-[#1e3a5f]/10">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#1e3a5f]" />
            <span className="text-xs text-[#1e3a5f] font-medium">上下文锁定</span>
            <Badge variant="secondary" className="bg-[#1e3a5f]/10 text-[#1e3a5f] text-xs">
              {selectedAnnotation.level === 'high' ? '高风险' : 
               selectedAnnotation.level === 'medium' ? '建议修改' : '缺失项'}
            </Badge>
          </div>
          <p className="text-xs text-[#64748b] mt-1 truncate max-w-full">
            {selectedAnnotation.content.substring(0, 100)}...
          </p>
        </div>
      )}

      {/* 消息列表 */}
      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-center">
              <div className="w-12 h-12 rounded-full bg-[#1e3a5f]/10 flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6 text-[#1e3a5f]" />
              </div>
              <p className="text-sm text-[#1e293b] mb-1">AI 合规审查助手</p>
              <p className="text-xs text-[#64748b] mb-4">
                点击左侧条款标注，锁定上下文进行对话
              </p>

              {/* 快捷问题 */}
              {selectedAnnotation && (
                <div className="w-full space-y-2">
                  <p className="text-xs text-[#64748b] text-left">快捷提问：</p>
                  <div className="grid grid-cols-1 gap-2">
                    {quickQuestions.map((question) => (
                      <Button
                        key={question}
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickQuestion(question)}
                        className="w-full text-left justify-start text-sm text-[#1e293b] border-slate-200 hover:bg-[#1e3a5f]/5 hover:border-[#1e3a5f]/30"
                      >
                        <ChevronRight className="w-4 h-4 mr-1 text-[#1e3a5f]" />
                        {question}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {/* AI消息 */}
                {message.role === 'assistant' && (
                  <div className="flex gap-2 max-w-[85%]">
                    <div className="w-8 h-8 rounded-full bg-[#1e3a5f]/10 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-[#1e3a5f]" />
                    </div>
                    <div className="bg-slate-50 rounded-lg rounded-tl-none p-3 space-y-2">
                      {/* 上下文引用 */}
                      {message.contextClause && (
                        <div className="bg-[#1e3a5f]/5 rounded p-2 text-xs text-[#1e3a5f] mb-2">
                          <Lock className="w-3 h-3 inline mr-1" />
                          引用条款：{message.contextClause.substring(0, 50)}...
                        </div>
                      )}
                      {/* 消息内容 */}
                      <p className="text-sm text-[#1e293b] whitespace-pre-wrap">{message.content}</p>
                      {/* 操作按钮 */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(message.content)}
                        className="h-6 px-2 text-[#64748b]"
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        复制
                      </Button>
                    </div>
                  </div>
                )}

                {/* 用户消息 */}
                {message.role === 'user' && (
                  <div className="flex gap-2 max-w-[85%]">
                    <div className="bg-[#1e3a5f] rounded-lg rounded-tr-none p-3">
                      {/* 上下文引用 */}
                      {message.contextClause && (
                        <div className="bg-white/20 rounded p-2 text-xs text-white mb-2">
                          <Lock className="w-3 h-3 inline mr-1" />
                          关于：{message.contextClause.substring(0, 30)}...
                        </div>
                      )}
                      <p className="text-sm text-white whitespace-pre-wrap">{message.content}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-[#64748b]" />
                    </div>
                  </div>
                )}
              </div>
            ))
          )}

          {/* 加载指示器 */}
          {isLoading && (
            <div className="flex gap-2">
              <div className="w-8 h-8 rounded-full bg-[#1e3a5f]/10 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-[#1e3a5f]" />
              </div>
              <div className="bg-slate-50 rounded-lg rounded-tl-none p-3">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-[#1e3a5f] rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-[#1e3a5f] rounded-full animate-bounce delay-75" />
                  <div className="w-2 h-2 bg-[#1e3a5f] rounded-full animate-bounce delay-150" />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* 输入区 */}
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        {/* 快捷问题（当有选中标注且输入为空时显示） */}
        {selectedAnnotation && inputValue === '' && messages.length === 0 && (
          <div className="mb-2 flex gap-2 overflow-x-auto pb-2">
            {quickQuestions.slice(0, 2).map((question) => (
              <Button
                key={question}
                variant="outline"
                size="sm"
                onClick={() => handleQuickQuestion(question)}
                className="text-xs whitespace-nowrap"
              >
                {question}
              </Button>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedAnnotation
                ? '针对当前条款提问...'
                : '输入您的合规审查问题...'
            }
            className="min-h-[40px] max-h-[120px] resize-none bg-white"
            disabled={isLoading}
          />
          <Button
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className="bg-[#1e3a5f] text-white hover:bg-[#2c4f7c] shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-[#64748b] mt-2">
          <MessageSquare className="w-3 h-3 inline mr-1" />
          Shift + Enter 换行，Enter 发送
        </p>
      </div>
    </div>
  );
}