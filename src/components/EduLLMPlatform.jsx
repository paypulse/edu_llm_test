import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Save, FileText, Settings, Trash2, Edit2, Plus, BookOpen, Sparkles } from 'lucide-react';

export default function EduLLMPlatform() {
  const [activeTab, setActiveTab] = useState('templates');
  const [templates, setTemplates] = useState([
    {
      id: 1,
      name: '영어 문법 설명',
      category: '언어',
      content: '다음 영어 문법을 쉽게 설명해주세요: ',
      description: '영어 문법을 학생들이 이해하기 쉽게 설명'
    },
    {
      id: 2,
      name: '수학 문제 풀이',
      category: '수학',
      content: '다음 수학 문제를 단계별로 풀이해주세요: ',
      description: '수학 문제의 단계별 풀이 과정 설명'
    },
    {
      id: 3,
      name: '코딩 개념 설명',
      category: '프로그래밍',
      content: '다음 프로그래밍 개념을 예제와 함께 설명해주세요: ',
      description: '프로그래밍 개념을 예제 코드와 함께 설명'
    }
  ]);
  
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('claude');
  
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    category: '',
    content: '',
    description: ''
  });
  const [isCreating, setIsCreating] = useState(false);
  
  const messagesEndRef = useRef(null);

  const models = [
    { id: 'claude', name: 'Claude (Anthropic)', icon: '🤖' },
    { id: 'gpt4', name: 'GPT-4 (OpenAI)', icon: '🧠' },
    { id: 'gemini', name: 'Gemini (Google)', icon: '✨' },
    { id: 'llama', name: 'Llama (Meta)', icon: '🦙' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setActiveTab('chat');
    setMessages([{
      role: 'system',
      content: `템플릿 "${template.name}"을 선택했습니다. 질문을 입력해주세요.`,
      templateName: template.name
    }]);
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading || !selectedTemplate) return;

    const fullQuery = selectedTemplate.content + input;
    const userMessage = { role: 'user', content: input, query: fullQuery };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    setTimeout(() => {
      const assistantMessage = {
        role: 'assistant',
        content: `[${models.find(m => m.id === selectedModel).name}의 응답]

"${fullQuery}"에 대한 답변입니다.

이것은 시뮬레이션된 응답입니다. 실제로는 선택된 LLM API (${selectedModel})로 요청이 전송되어 실제 답변을 받게 됩니다.

백엔드 연동 시:
- 템플릿 프롬프트: "${selectedTemplate.content}"
- 사용자 입력: "${input}"
- 선택된 모델: ${selectedModel}
- 전체 쿼리: "${fullQuery}"`,
        model: selectedModel
      };
      
      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const handleCreateTemplate = () => {
    if (!newTemplate.name || !newTemplate.content) {
      alert('템플릿 이름과 내용은 필수입니다.');
      return;
    }

    const template = {
      id: templates.length + 1,
      ...newTemplate
    };

    setTemplates([...templates, template]);
    setNewTemplate({ name: '', category: '', content: '', description: '' });
    setIsCreating(false);
  };

  const handleDeleteTemplate = (id) => {
    if (confirm('정말 삭제하시겠습니까?')) {
      setTemplates(templates.filter(t => t.id !== id));
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* 사이드바 - 템플릿 관리 */}
      <div className="w-80 bg-white shadow-xl border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-purple-600">
          <div className="flex items-center gap-3 text-white">
            <BookOpen className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">교육용 LLM</h1>
              <p className="text-sm text-indigo-100">템플릿 기반 학습</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-gray-600">저장된 템플릿</h2>
            <button
              onClick={() => setIsCreating(!isCreating)}
              className="p-1 hover:bg-indigo-50 rounded-full transition-colors"
            >
              <Plus className="w-5 h-5 text-indigo-600" />
            </button>
          </div>

          {isCreating && (
            <div className="bg-indigo-50 p-4 rounded-lg space-y-3 mb-4">
              <input
                placeholder="템플릿 이름"
                value={newTemplate.name}
                onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                className="w-full px-3 py-2 border border-indigo-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                placeholder="카테고리"
                value={newTemplate.category}
                onChange={(e) => setNewTemplate({...newTemplate, category: e.target.value})}
                className="w-full px-3 py-2 border border-indigo-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <textarea
                placeholder="프롬프트 내용 (예: 다음 내용을 설명해주세요: )"
                value={newTemplate.content}
                onChange={(e) => setNewTemplate({...newTemplate, content: e.target.value})}
                className="w-full px-3 py-2 border border-indigo-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                rows="3"
              />
              <input
                placeholder="설명"
                value={newTemplate.description}
                onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                className="w-full px-3 py-2 border border-indigo-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCreateTemplate}
                  className="flex-1 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700"
                >
                  저장
                </button>
                <button
                  onClick={() => setIsCreating(false)}
                  className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300"
                >
                  취소
                </button>
              </div>
            </div>
          )}

          {templates.map((template) => (
            <div
              key={template.id}
              className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                selectedTemplate?.id === template.id
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 bg-white hover:border-indigo-300'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1" onClick={() => handleSelectTemplate(template)}>
                  <h3 className="font-semibold text-gray-800">{template.name}</h3>
                  <span className="inline-block px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full mt-1">
                    {template.category}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteTemplate(template.id)}
                  className="p-1 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
              <p className="text-sm text-gray-600 mb-2">{template.description}</p>
              <p className="text-xs text-gray-400 bg-gray-50 p-2 rounded">
                {template.content}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 메인 영역 - 채팅 */}
      <div className="flex-1 flex flex-col">
        {/* 헤더 */}
        <div className="bg-white shadow-sm px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              {selectedTemplate ? (
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{selectedTemplate.name}</h2>
                  <p className="text-sm text-gray-500">{selectedTemplate.description}</p>
                </div>
              ) : (
                <div>
                  <h2 className="text-xl font-bold text-gray-800">템플릿을 선택해주세요</h2>
                  <p className="text-sm text-gray-500">왼쪽에서 사용할 템플릿을 선택하세요</p>
                </div>
              )}
            </div>

            {/* LLM 모델 선택 */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">모델:</span>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {models.map(model => (
                  <option key={model.id} value={model.id}>
                    {model.icon} {model.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 채팅 영역 */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Sparkles className="w-16 h-16 text-indigo-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                학습을 시작해보세요!
              </h3>
              <p className="text-gray-500">
                왼쪽에서 템플릿을 선택하고 질문을 입력하세요
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx}>
                {msg.role === 'system' ? (
                  <div className="flex justify-center">
                    <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm">
                      <FileText className="w-4 h-4 inline mr-2" />
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  <div className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Bot className="w-6 h-6 text-white" />
                      </div>
                    )}
                    
                    <div className="max-w-2xl">
                      <div className={`px-5 py-3 rounded-2xl ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white text-gray-800 shadow-md'
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      {msg.model && (
                        <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                          <span>{models.find(m => m.id === msg.model)?.icon}</span>
                          <span>{models.find(m => m.id === msg.model)?.name}</span>
                        </div>
                      )}
                    </div>

                    {msg.role === 'user' && (
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-6 h-6 text-white" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div className="bg-white px-5 py-3 rounded-2xl shadow-md">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* 입력 영역 */}
        <div className="bg-white border-t border-gray-200 px-6 py-4">
          <div className="max-w-4xl mx-auto">
            {selectedTemplate && (
              <div className="mb-3 text-sm text-gray-600 bg-indigo-50 px-4 py-2 rounded-lg">
                <strong>프롬프트:</strong> {selectedTemplate.content}
                <span className="text-indigo-600 font-semibold">[여기에 입력한 내용이 추가됩니다]</span>
              </div>
            )}
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={selectedTemplate ? "질문을 입력하세요..." : "먼저 템플릿을 선택하세요"}
                className="flex-1 px-5 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                disabled={isLoading || !selectedTemplate}
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !input.trim() || !selectedTemplate}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg"
              >
                <Send className="w-5 h-5" />
                전송
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}