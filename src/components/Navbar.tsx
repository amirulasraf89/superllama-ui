import React from 'react';
import { Bot, Settings, FileUp, Sparkles, Menu } from 'lucide-react';

interface NavbarProps {
  onOpenSettings: () => void;
  onOpenPdfUpload: () => void;
  onOpenModelTraining: () => void;
  onToggleSidebar: () => void;
}

export function Navbar({ onOpenSettings, onOpenPdfUpload, onOpenModelTraining, onToggleSidebar }: NavbarProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 shadow-sm flex items-center justify-between z-10 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3">
        <button 
          onClick={onToggleSidebar}
          className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors md:hidden"
        >
          <Menu size={20} />
        </button>
        <div className="bg-blue-600 p-1.5 sm:p-2 rounded-lg text-white">
          <Bot size={20} className="sm:w-6 sm:h-6" />
        </div>
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-gray-900 leading-tight">SuperLlama</h1>
          <p className="text-[10px] sm:text-xs text-green-600 font-medium hidden xs:block">✨ Sedia membantu</p>
        </div>
      </div>
      <div className="flex items-center gap-1 sm:gap-2">
        <button
          onClick={onOpenModelTraining}
          className="p-1.5 sm:p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors flex items-center gap-1.5 text-xs sm:text-sm font-medium border border-transparent hover:border-purple-200"
          title="Ajar Kemahiran Baru (Ollama / LoRA)"
        >
          <Sparkles size={18} className="sm:w-5 sm:h-5" />
          <span className="hidden lg:inline">Ajar Model</span>
        </button>
        <div className="w-px h-5 sm:h-6 bg-gray-200 mx-0.5 sm:mx-1"></div>
        <button
          onClick={onOpenPdfUpload}
          className="p-1.5 sm:p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1.5 text-xs sm:text-sm font-medium"
          title="Muat Naik Dokumen PDF"
        >
          <FileUp size={18} className="sm:w-5 sm:h-5" />
          <span className="hidden md:inline">Muat Naik PDF</span>
        </button>
        <div className="w-px h-5 sm:h-6 bg-gray-200 mx-0.5 sm:mx-1"></div>
        <button
          onClick={onOpenSettings}
          className="p-1.5 sm:p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          title="Tetapan API"
        >
          <Settings size={18} className="sm:w-5 sm:h-5" />
        </button>
      </div>
    </header>
  );
}
