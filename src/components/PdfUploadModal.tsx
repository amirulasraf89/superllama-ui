import React, { useState, useRef } from 'react';
import { Upload, X, Loader2, FileText, CheckCircle, Image as ImageIcon } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
// For Vite, import worker like this
// @ts-ignore
import pdfWorkerSrc from 'pdfjs-dist/build/pdf.worker.mjs?url';
import Tesseract from 'tesseract.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerSrc;

interface PdfUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PdfUploadModal({ isOpen, onClose }: PdfUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'text' | 'ocr'>('text');
  const [isUploading, setIsUploading] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error', message: string, chunks?: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadStatus(null);
      setProgressMsg('');
    }
  };

  const handleTextUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setUploadStatus(null);
    setProgressMsg('Memuat naik fail ke server...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/chroma/upload-pdf', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Gagal memuat naik PDF');
      
      setUploadStatus({ type: 'success', message: data.message, chunks: data.chunks });
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error: any) {
      setUploadStatus({ type: 'error', message: error.message || 'Ralat berlaku' });
    } finally {
      setIsUploading(false);
      setProgressMsg('');
    }
  };

  const handleOcrUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setUploadStatus(null);
    
    try {
      setProgressMsg('Membaca fail PDF...');
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      const numPages = pdf.numPages;
      let fullText = '';
      
      for (let i = 1; i <= numPages; i++) {
        setProgressMsg(`Mengekstrak imej halaman ${i}/${numPages}...`);
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 }); // Scale up for better OCR
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        await page.render({ canvasContext: ctx, viewport: viewport } as any).promise;
        
        setProgressMsg(`Menjalankan OCR pada halaman ${i}/${numPages} (Ini mungkin mengambil masa)...`);
        
        // recognize from the canvas
        const { data: { text } } = await Tesseract.recognize(
          canvas,
          'eng+msa', // English & Malay
          {
            logger: m => {
              if (m.status === 'recognizing text') {
                setProgressMsg(`OCR Halaman ${i}/${numPages}: ${Math.round(m.progress * 100)}% siap`);
              }
            }
          }
        );
        
        fullText += `\n\n--- Halaman ${i} ---\n\n` + text;
      }
      
      setProgressMsg('Menghantar hasil Teks ke server...');
      
      const res = await fetch('/api/chroma/upload-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: fullText, sourceName: file.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server gagal memproses teks.');
      
      setUploadStatus({ type: 'success', message: data.message, chunks: data.chunks });
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error: any) {
      console.error(error);
      setUploadStatus({ type: 'error', message: error.message || 'Ralat membaca PDF dengan OCR' });
    } finally {
      setIsUploading(false);
      setProgressMsg('');
    }
  };

  const handleUpload = () => {
    if (mode === 'ocr') handleOcrUpload();
    else handleTextUpload();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <FileText size={20} className="text-blue-600" />
            Muat Naik PDF ke ChromaDB
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          <div className="flex gap-4 p-1 bg-gray-100 rounded-lg">
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-2 ${mode === 'text' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
              onClick={() => setMode('text')}
            >
              <FileText size={16} /> PDF Biasa (Teks)
            </button>
            <button
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-2 ${mode === 'ocr' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
              onClick={() => setMode('ocr')}
            >
              <ImageIcon size={16} /> Gambar berscan (OCR)
            </button>
          </div>
          
          <p className="text-sm text-gray-600">
            {mode === 'text' 
              ? "Gunakan mod ini untuk PDF elektronik biasa yang boleh disalin teksnya. Lebih cepat dan tepat."
              : "Gunakan mod ini untuk PDF yang merupakan imej (hasil scan). Sistem akan membaca imej dan menukar kepada teks menggunakan Tesseract.js (Ini memakan masa lama dan bergantung kuasa PC anda)."
            }
          </p>

          <div
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${file ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'}`}
            onClick={() => !isUploading && fileInputRef.current?.click()}
          >
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
              disabled={isUploading}
            />
            {isUploading ? (
              <Loader2 size={32} className="text-blue-600 mb-3 animate-spin" />
            ) : (
              <Upload size={32} className={`${file ? 'text-blue-500' : 'text-gray-400'} mb-3`} />
            )}
            
            {file ? (
              <div className="text-sm font-medium text-blue-600 break-all">{file.name}</div>
            ) : (
              <div>
                <p className="text-sm font-medium text-gray-900">Klik untuk pilih fail PDF</p>
                <p className="text-xs text-gray-500 mt-1">Hanya fail .pdf dibenarkan</p>
              </div>
            )}
            
            {progressMsg && (
              <p className="text-sm text-blue-600 font-medium mt-4 animate-pulse">{progressMsg}</p>
            )}
          </div>

          {uploadStatus && (
            <div className={`p-4 rounded-xl text-sm flex items-start gap-3 ${uploadStatus.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
              {uploadStatus.type === 'success' ? <CheckCircle size={20} className="text-green-600 shrink-0" /> : <X size={20} className="text-red-600 shrink-0" />}
              <div>
                <p className="font-medium">{uploadStatus.message}</p>
                {uploadStatus.chunks && (
                  <p className="mt-1 opacity-80 text-xs text-green-700">Berjaya dipotong kepada {uploadStatus.chunks} chunks untuk carian.</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || isUploading}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-2"
          >
            {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {isUploading ? 'Memproses...' : 'Mula Muat Naik / Scan'}
          </button>
        </div>
      </div>
    </div>
  );
}
