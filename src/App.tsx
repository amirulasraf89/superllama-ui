import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { User, Bot, Loader2, Copy, Check, Calculator } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { NavbarBottom } from './components/NavbarBottom';
import { Sidebar } from './components/Sidebar';
import { SettingsModal } from './components/SettingsModal';
import { PdfUploadModal } from './components/PdfUploadModal';
import { ModelTrainingModal } from './components/ModelTrainingModal';
import { API_BASE, apiUrl } from './config';
import { get, set } from 'idb-keyval';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Gagal menyalin:', err);
    }
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-800 transition-colors bg-gray-50 px-2.5 py-1.5 rounded-md border border-gray-200 hover:border-gray-300"
    >
      {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
      {copied ? <span className="text-green-600">Disalin!</span> : <span>Salin</span>}
    </button>
  );
};

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const generateId = () => {
    return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
  };

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'default-1',
      role: 'assistant',
      content: 'Hai! Saya **SuperLlama** 🦙. Saya disambungkan terus ke pelayan API anda, dan saya sedia membantu dengan analisis dan pengiraan.'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPdfUploadOpen, setIsPdfUploadOpen] = useState(false);
  const [isModelTrainingOpen, setIsModelTrainingOpen] = useState(false);
  const [ollamaUrl, setOllamaUrl] = useState('http://127.0.0.1:11434');
  const [ollamaModel, setOllamaModel] = useState('gemma4');
  const [tavilyKey, setTavilyKey] = useState('');
  const [messageCount, setMessageCount] = useState(0);

  // ===== HANDSHAKE AWAL: ping server bila app mount =====
  useEffect(() => {
    const handshake = async () => {
      try {
        const res = await fetch(apiUrl('/api/health'));
        if (res.ok) {
          const data = await res.json();
          console.log('✅ Server handshake OK:', data);
        } else {
          console.warn('⚠️  Handshake balas status', res.status);
        }
      } catch (e) {
        console.error('❌ Handshake gagal — server mungkin offline:', e);
      }
    };
    handshake();
  }, []);

  useEffect(() => {
    const loadSettings = async () => {
      const savedUrl = (await get('ollama_url')) || import.meta.env.VITE_OLLAMA_URL || 'http://127.0.0.1:11434';
      const savedModel = (await get('ollama_model')) || import.meta.env.VITE_OLLAMA_MODEL || 'gemma4';
      const savedTavilyKey = (await get('tavily_api_key')) || '';

      if (savedUrl) setOllamaUrl(savedUrl as string);
      if (savedModel) setOllamaModel(savedModel as string);
      if (savedTavilyKey) setTavilyKey(savedTavilyKey as string);
    };

    const loadSessions = async () => {
      const savedSessions = await get('chat_sessions');
      if (savedSessions) {
        setSessions(savedSessions as ChatSession[]);
      }
    };

    loadSettings();
    loadSessions();
  }, []);

  // Save sessions whenever they change
  useEffect(() => {
    if (sessions.length > 0) {
      set('chat_sessions', sessions);
    }
  }, [sessions]);

  // Update messages when session changes
  useEffect(() => {
    if (currentSessionId) {
      const session = sessions.find(s => s.id === currentSessionId);
      if (session) {
        // Only update if messages are actually different
        const currentMsgsHash = JSON.stringify(messages.map(m => ({ id: m.id, content: m.content })));
        const sessionMsgsHash = JSON.stringify(session.messages.map(m => ({ id: m.id, content: m.content })));
        
        if (currentMsgsHash !== sessionMsgsHash) {
          setMessages(session.messages);
        }
      }
    } else {
      if (messages.length !== 1 || messages[0].id !== 'default-1') {
        setMessages([
          {
            id: 'default-1',
            role: 'assistant',
            content: 'Hai! Saya **SuperLlama** 🦙. Saya disambungkan terus ke pelayan API anda, dan saya sedia membantu dengan analisis dan pengiraan.'
          }
        ]);
      }
    }
  }, [currentSessionId, sessions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const formatLaTeX = (text: string) => {
    if (!text) return text;
    return text.replace(/\\\[/g, '$$$$').replace(/\\\]/g, '$$$$').replace(/\\\(/g, '$').replace(/\\\)/g, '$');
  };

  const parseThinking = (text: string) => {
    const match = text.match(/<think>([\s\S]*?)<\/think>/i);
    if (match) {
      return {
        thinking: match[1].trim(),
        content: text.replace(/<think>[\s\S]*?<\/think>/i, '').trim()
      };
    }
    const unclosedMatch = text.match(/<think>([\s\S]*)/i);
    if (unclosedMatch) {
      return {
        thinking: unclosedMatch[1].trim(),
        content: ''
      };
    }
    return { thinking: null, content: text };
  };

  const handleSelectSession = (id: string) => {
    setCurrentSessionId(id);
  };

  const handleNewChat = () => {
    setCurrentSessionId(null);
    setMessageCount(0);
    setMessages([
      {
        id: 'default-1',
        role: 'assistant',
        content: 'Hai! Saya **SuperLlama** 🦙. Saya disambungkan terus ke pelayan API anda, dan saya sedia membantu dengan analisis dan pengiraan.'
      }
    ]);
  };

  const handleDeleteSession = async (id: string) => {
    const updatedSessions = sessions.filter(s => s.id !== id);
    setSessions(updatedSessions);
    await set('chat_sessions', updatedSessions);
    if (currentSessionId === id) {
      handleNewChat();
    }
  };

  // Helper function to update or create a session without relying on stale state
  const syncSession = (sessionId: string | null, msgList: Message[]) => {
    const title = msgList.find(m => m.role === 'user')?.content.substring(0, 30) || 'Sembang Baharu';
    const now = Date.now();

    if (!sessionId) {
      const newId = generateId();
      const newSession: ChatSession = {
        id: newId,
        title,
        messages: msgList,
        updatedAt: now
      };
      setSessions(prev => {
        // Prevent duplicates if already added
        if (prev.find(s => s.id === newId)) return prev;
        return [...prev, newSession];
      });
      setCurrentSessionId(newId);
      return newId;
    } else {
      setSessions(prev => prev.map(s =>
        s.id === sessionId
          ? { ...s, messages: msgList, updatedAt: now }
          : s
      ));
      return sessionId;
    }
  };

  const handleSend = async (e?: React.FormEvent, imageBase64?: string) => {
    e?.preventDefault();
    if ((!inputValue.trim() && !imageBase64) || isLoading) return;

    const tempUserId = generateId();
    const tempAssistantId = generateId();
    const userMessage: Message = { id: tempUserId, role: 'user', content: inputValue.trim(), image: imageBase64 };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue('');
    setIsLoading(true);

    const newCount = messageCount + 1;
    setMessageCount(newCount);

    // Track state within the function to avoid race conditions
    let activeSessionId = currentSessionId;

    try {
      // Auto-clear logic: if count is 4, clear context first
      if (newCount >= 4) {
        console.log("🚀 Had 4 mesej dicapai. Mengosongkan memori backend untuk mengelakkan crash...");
        try {
          await fetch(apiUrl('/api/context/clear'), { method: 'POST' });
          setMessageCount(0);
          setMessages(prev => [...prev, { 
            id: generateId(), 
            role: 'assistant', 
            content: '*⚙️ Memori backend telah dibersihkan secara automatik untuk kelancaran sistem.*' 
          }]);
        } catch (clearErr) {
          console.error("Gagal clear context:", clearErr);
        }
      }

      const response = await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.content, ollamaUrl, ollamaModel, tavilyKey, imageBase64 })
      });

      if (!response.ok) throw new Error(`Ralat API: ${response.status}`);
      if (!response.body) throw new Error(`Tiada respon dari pelayan`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");

      let currentContent = "";
      let hasStartedStream = false;
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunkRaw = decoder.decode(value, { stream: true });
        
        buffer += chunkRaw;
        let lines = buffer.split('\n');
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || trimmedLine.startsWith(':')) continue;

          if (trimmedLine.startsWith('data:')) {
            const dataStr = trimmedLine.replace(/^data:\s*/, '');
            if (dataStr === '[DONE]') break;

            try {
              const data = JSON.parse(dataStr);
              if (data.token) {
                if (!hasStartedStream) {
                  hasStartedStream = true;
                  setIsLoading(false);
                  currentContent += data.token;
                  const assistantMsg: Message = { id: tempAssistantId, role: 'assistant', content: currentContent };
                  const updatedMsgs = [...newMessages, assistantMsg];
                  setMessages(updatedMsgs);
                } else {
                  currentContent += data.token;
                  setMessages(prev => {
                    return prev.map(m => m.id === tempAssistantId ? { ...m, content: currentContent } : m);
                  });
                }
              }
            } catch (ex) {
              console.warn("🟡 Data terpotong:", dataStr);
            }
          }
        }
      }
      setIsLoading(false);
      
      // Update session after streaming is finished
      setMessages(prev => {
        activeSessionId = syncSession(activeSessionId, prev);
        return prev;
      });

    } catch (error: any) {
      console.error(error);
      const errorMsg: Message = { id: generateId(), role: 'assistant', content: 'Maaf, terdapat ralat semasa menghantar mesej. Periksa sambungan ke pelayan.' };
      const withError = [...newMessages, errorMsg];
      setMessages(withError);
      syncSession(activeSessionId, withError);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex bg-[#f9fafb] text-gray-900 font-sans">
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 relative h-full">
        <div className="flex-none">
          <Navbar
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenPdfUpload={() => setIsPdfUploadOpen(true)}
            onOpenModelTraining={() => setIsModelTrainingOpen(true)}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          />
        </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto w-full p-4 sm:p-6 pb-6 space-y-6">

          {messages.length === 1 && (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 opacity-40">
              <div className="bg-blue-100 p-5 rounded-full">
                <Calculator size={50} className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold">SuperLlama Engine</h2>
                <p className="text-sm">Sedia membantu dengan analisis dan pengiraan.</p>
                <p className="text-xs mt-2 text-gray-400">API: {API_BASE || '(relative)'}</p>
              </div>
            </div>
          )}

          {messages.map((message) => {
            const { thinking, content } = message.role === 'assistant'
              ? parseThinking(message.content)
              : { thinking: null, content: message.content };

            return (
              <div key={message.id} className={`flex items-start gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`flex-shrink-0 mt-1 w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${message.role === 'user' ? 'bg-gray-800 text-white' : 'bg-blue-600 text-white'}`}>
                  {message.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>

                <div className={`max-w-[95%] sm:max-w-[90%] overflow-x-auto rounded-2xl px-5 py-4 shadow-sm ${message.role === 'user' ? 'bg-gray-800 text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'}`}>
                  {message.role === 'user' ? (
                    <div className="flex flex-col gap-2">
                       {message.image && (
                         <img src={message.image} alt="User attachment" className="max-w-[200px] rounded-lg border border-gray-600 shadow-sm" />
                       )}
                       {content && <div className="whitespace-pre-wrap text-[15px]">{content}</div>}
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      {thinking && (
                        <details open className="mb-4 bg-gray-50 rounded-lg border border-gray-200 overflow-hidden cursor-pointer group">
                          <summary className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 bg-gray-100/50 hover:bg-gray-100 select-none flex items-center gap-2">
                            <span className="group-open:rotate-90 transition-transform text-xs">▶</span>
                            Melihat Proses Pemikiran
                          </summary>
                          <div className="px-4 py-3 text-sm text-gray-600 bg-gray-50/50 border-t border-gray-200 whitespace-pre-wrap font-mono relative leading-relaxed">
                            {thinking}
                          </div>
                        </details>
                      )}

                      {content && (
                        <div className="prose prose-sm sm:prose-base max-w-none text-gray-800 prose-p:leading-relaxed prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-a:text-blue-600 overflow-x-auto">
                          <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                            {formatLaTeX(content)}
                          </ReactMarkdown>
                        </div>
                      )}
                      <div className="mt-2 pt-3 border-t border-gray-100 flex justify-end">
                        <CopyButton text={message.content} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-sm">
                <Bot size={18} />
              </div>
              <div className="bg-white border py-3 px-4 border-gray-200 shadow-sm rounded-2xl rounded-tl-none flex items-center gap-2">
                <Loader2 className="animate-spin text-blue-600" size={18} />
                <span className="text-gray-500 text-sm font-medium">Sedang menaip...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="flex-none bg-[#f9fafb] p-4 sm:p-6 pb-4">
        <div className="max-w-3xl mx-auto w-full">
          <NavbarBottom
            inputValue={inputValue}
            setInputValue={setInputValue}
            handleSend={handleSend}
            isLoading={isLoading}
          />
        </div>
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        ollamaUrl={ollamaUrl}
        setOllamaUrl={setOllamaUrl}
        ollamaModel={ollamaModel}
        setOllamaModel={setOllamaModel}
        tavilyKey={tavilyKey}
        setTavilyKey={setTavilyKey}
      />

      <PdfUploadModal
        isOpen={isPdfUploadOpen}
        onClose={() => setIsPdfUploadOpen(false)}
      />

      <ModelTrainingModal
        isOpen={isModelTrainingOpen}
        onClose={() => setIsModelTrainingOpen(false)}
        ollamaUrl={ollamaUrl}
        baseModel={ollamaModel}
      />
    </div>
  </div>
  );
}
