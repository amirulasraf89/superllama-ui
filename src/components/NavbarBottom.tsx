import React, { useState, useRef } from 'react';
import { Send, Image as ImageIcon, X } from 'lucide-react';

interface NavbarBottomProps {
  inputValue: string;
  setInputValue: (value: string) => void;
  handleSend: (e?: React.FormEvent, imageBase64?: string) => void;
  isLoading: boolean;
}

export function NavbarBottom({
  inputValue,
  setInputValue,
  handleSend,
  isLoading,
}: NavbarBottomProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    if (e.target) e.target.value = '';
  };

  const onSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!inputValue.trim() && !selectedImage) || isLoading) return;
    handleSend(e, selectedImage || undefined);
    setSelectedImage(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <footer className="bg-white border-t border-gray-200 p-4 w-full shrink-0">
      <div className="max-w-4xl mx-auto w-full relative">
        {selectedImage && (
          <div className="mb-3 relative inline-block">
            <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-xl border border-gray-200 shadow-sm" />
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-1 shadow-md hover:bg-gray-700 transition"
            >
              <X size={14} />
            </button>
          </div>
        )}
        <form
          onSubmit={onSubmit}
          className="flex items-end gap-2 bg-gray-50 border border-gray-300 rounded-2xl p-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all shadow-sm"
        >
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-shrink-0 p-3 text-gray-500 hover:text-blue-600 transition-colors"
            title="Muat Naik Gambar untuk AI lihat"
          >
            <ImageIcon size={20} />
          </button>
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={onFileChange} 
          />
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Berbual dengan SuperLlama..."
            className="flex-1 max-h-32 min-h-[44px] bg-transparent resize-none border-0 focus:ring-0 py-3 outline-none w-full"
            rows={1}
          />
          <button
            type="submit"
            disabled={(!inputValue.trim() && !selectedImage) || isLoading}
            className="flex-shrink-0 bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={20} />
          </button>
        </form>
        <div className="text-center mt-2">
          <span className="text-xs text-gray-400">SuperLlama boleh melakukan kesilapan. Pertimbangkan untuk memeriksa maklumat penting.</span>
        </div>
      </div>
    </footer>
  );
}
