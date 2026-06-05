import React, { useState } from 'react';
import { X, Server } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  ollamaUrl: string;
  setOllamaUrl: (url: string) => void;
  ollamaModel: string;
  setOllamaModel: (model: string) => void;
  tavilyKey: string;
  setTavilyKey: (key: string) => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  ollamaUrl,
  setOllamaUrl,
  ollamaModel,
  setOllamaModel,
  tavilyKey,
  setTavilyKey,
}: SettingsModalProps) {
  const [localUrl, setLocalUrl] = useState(ollamaUrl);
  const [localModel, setLocalModel] = useState(ollamaModel);
  const [localTavilyKey, setLocalTavilyKey] = useState(tavilyKey);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setOllamaUrl(localUrl);
    setOllamaModel(localModel);
    setTavilyKey(localTavilyKey);
    
    const { set } = await import('idb-keyval');
    await set('ollama_url', localUrl);
    await set('ollama_model', localModel);
    await set('tavily_api_key', localTavilyKey);
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Server size={20} className="text-blue-600" />
            Tetapan Ollama
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ollama Base URL
            </label>
            <input
              type="text"
              value={localUrl}
              onChange={(e) => setLocalUrl(e.target.value)}
              placeholder="Cth: http://localhost:11434"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Model Name (Ollama)
            </label>
            <select
              value={localModel}
              onChange={(e) => setLocalModel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            >
              <option value="llama3.1">llama3.1 - Untuk berbual kosong</option>
              <option value="deepseek-r1:8b">deepseek-r1:8b - Untuk Matematik</option>
              <option value="gemma4">gemma4 - Untuk jawapan yang detail</option>
              <option value="llava:34b">llava:34b - Untuk baca gambar</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tavily API Key
            </label>
            <input
              type="password"
              value={localTavilyKey}
              onChange={(e) => setLocalTavilyKey(e.target.value)}
              placeholder="tvly-..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
