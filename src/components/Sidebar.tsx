import React from 'react';
import { Plus, MessageSquare, Trash2, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  isOpen,
  onClose
}) => {
  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={cn(
          "fixed inset-0 bg-black/20 bg-opacity-50 z-40 transition-opacity md:hidden",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 transform md:relative md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-4 border-b border-gray-100">
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) onClose();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
          >
            <Plus size={18} />
            Sembang Baharu
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {sessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center opacity-40">
              <MessageSquare size={32} className="mb-2" />
              <p className="text-xs font-medium">Tiada sejarah sembang</p>
            </div>
          ) : (
            <div className="space-y-4">
               <div>
                  <h3 className="px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                     <Clock size={10} />
                     Sejarah Sembang
                  </h3>
                  <div className="space-y-0.5">
                    {sessions
                      .sort((a, b) => b.updatedAt - a.updatedAt)
                      .map((session) => (
                        <div
                          key={session.id}
                          className={cn(
                            "group flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all",
                            currentSessionId === session.id
                              ? "bg-blue-50 text-blue-700"
                              : "hover:bg-gray-50 text-gray-700"
                          )}
                          onClick={() => {
                            onSelectSession(session.id);
                            if (window.innerWidth < 768) onClose();
                          }}
                        >
                          <MessageSquare
                            size={16}
                            className={cn(
                              currentSessionId === session.id ? "text-blue-600" : "text-gray-400"
                            )}
                          />
                          <span className="flex-1 text-sm font-medium truncate">
                            {session.title || "Sembang Baharu"}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteSession(session.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-opacity"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                  </div>
               </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100 mt-auto">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                SL
             </div>
             <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">SuperLlama User</p>
                <p className="text-[10px] text-gray-500 font-medium">Local Session</p>
             </div>
          </div>
        </div>
      </aside>
    </>
  );
};
