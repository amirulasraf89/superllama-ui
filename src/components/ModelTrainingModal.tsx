import React, { useState } from 'react';
import { X, Save, Download, Plus, Trash2, BookOpen, Loader2, Globe } from 'lucide-react';

interface ExamplePair {
  user: string;
  assistant: string;
}

interface ModelTrainingModalProps {
  isOpen: boolean;
  onClose: () => void;
  ollamaUrl: string;
  baseModel: string;
}

export function ModelTrainingModal({
  isOpen,
  onClose,
  ollamaUrl,
  baseModel
}: ModelTrainingModalProps) {
  const [newModelName, setNewModelName] = useState(`${baseModel}-custom`);
  const [systemPrompt, setSystemPrompt] = useState('Kamu adalah pakar dalam...');
  const [examples, setExamples] = useState<ExamplePair[]>([{ user: '', assistant: '' }]);
  const [isLoading, setIsLoading] = useState(false);
  const [scrapeUrl, setScrapeUrl] = useState('');
  const [isScraping, setIsScraping] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  if (!isOpen) return null;

  const addExample = () => {
    setExamples([...examples, { user: '', assistant: '' }]);
  };

  const removeExample = (index: number) => {
    const newExamples = [...examples];
    newExamples.splice(index, 1);
    setExamples(newExamples);
  };

  const updateExample = (index: number, field: 'user' | 'assistant', value: string) => {
    const newExamples = [...examples];
    newExamples[index][field] = value;
    setExamples(newExamples);
  };

  const scrapeFromWeb = async () => {
    if (!scrapeUrl.trim()) return setStatus({ type: 'error', message: 'Sila masukkan URL web yang sah.' });
    setIsScraping(true);
    setStatus({ type: 'info', message: 'Sedang membaca web & menjana contoh Q&A... (Ini mungkin mengambil masa sikit)' });
    
    try {
      const response = await fetch('/api/dataset/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: scrapeUrl, ollamaUrl, ollamaModel: baseModel })
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error);

      if (data.pairs && Array.isArray(data.pairs)) {
        const currentFiltered = examples.filter(ex => ex.user.trim() || ex.assistant.trim());
        setExamples([...currentFiltered, ...data.pairs]);
        setStatus({ type: 'success', message: `${data.pairs.length} contoh Q&A (Dataset) berjaya diekstrak dari web!` });
        setScrapeUrl('');
      } else {
        throw new Error('Dapat format yang tidak dijangka dari pelayan.');
      }
    } catch (error: any) {
      setStatus({ type: 'error', message: `Gagal scrape: ${error.message}` });
    } finally {
      setIsScraping(false);
    }
  };

  const downloadJsonl = () => {
    // Generate ShareGPT / Alpaca format for LoRA fine-tuning
    const jsonlLines = examples
      .filter((ex) => ex.user.trim() || ex.assistant.trim())
      .map((ex) => {
        // Using standard chat format for JSONL
        const conversation = {
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: ex.user },
            { role: "assistant", content: ex.assistant }
          ]
        };
        return JSON.stringify(conversation);
      });

    if (jsonlLines.length === 0) {
      setStatus({ type: 'error', message: 'Sila masukkan sekurang-kurangnya satu contoh sebelum memuat turun.' });
      return;
    }

    const blob = new Blob([jsonlLines.join('\n')], { type: 'application/jsonl' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${newModelName || 'lora-dataset'}.jsonl`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setStatus({ type: 'success', message: 'Dataset .jsonl berjaya dimuat turun! Anda boleh gunakan ini dalam alat seperti Unsloth.' });
  };

  const createModelfile = async () => {
    if (!newModelName.trim()) {
      setStatus({ type: 'error', message: 'Sila masukkan nama model baharu.' });
      return;
    }
    if (!baseModel) {
      setStatus({ type: 'error', message: 'Tiada Base Model dikesan. Sila pilih model di Tetapan (Settings).' });
      return;
    }

    setIsLoading(true);
    setStatus({ type: 'info', message: 'Sedang mencipta model di dalam Ollama...' });

    try {
      const response = await fetch('/api/ollama/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ollamaUrl,
          baseModel,
          newModelName,
          systemPrompt,
          examples: examples.filter((ex) => ex.user.trim() && ex.assistant.trim())
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Ralat tidak diketahui.');

      setStatus({ type: 'success', message: `Model '${newModelName}' berjaya dicipta! Sila tukar ke model ini di bahagian tetapan (Settings).` });
    } catch (error: any) {
      setStatus({ type: 'error', message: `Gagal mencipta model: ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50/80">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
              <BookOpen size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Pakar Model & Fine-Tuning</h2>
              <p className="text-sm text-gray-500">Ajar model gaya (style) atau kemahiran baru.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition text-gray-500">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {status.message && (
            <div className={`p-4 rounded-xl border ${
              status.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 
              status.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 
              'bg-blue-50 border-blue-200 text-blue-700'
            }`}>
              {status.message}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4 flex flex-col">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Nama Model Baru</label>
                <input
                  type="text"
                  value={newModelName}
                  onChange={(e) => setNewModelName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Contoh: llama-pakar-it"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Base Model (Model Asal)</label>
                <input
                  type="text"
                  value={baseModel}
                  readOnly
                  className="w-full px-4 py-2 border border-gray-200 bg-gray-50 text-gray-500 rounded-xl outline-none"
                />
                <p className="text-xs text-gray-500">Bebas diubah di tetingkap Tetapan Utama.</p>
              </div>

              <div className="space-y-2 mt-4 pt-4 border-t border-gray-100">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Globe size={16} className="text-blue-500" /> Ekstrak Automatik dari Web
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={scrapeUrl}
                    onChange={(e) => setScrapeUrl(e.target.value)}
                    placeholder="https://ms.wikipedia.org/wiki/Sains"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    disabled={isScraping}
                  />
                  <button
                    onClick={scrapeFromWeb}
                    disabled={isScraping || !scrapeUrl}
                    className="px-4 py-2 bg-blue-50 text-blue-600 font-medium rounded-xl hover:bg-blue-100 disabled:opacity-50 transition flex items-center justify-center min-w-[100px] text-sm"
                  >
                    {isScraping ? <Loader2 size={16} className="animate-spin" /> : 'Jana Dataset'}
                  </button>
                </div>
                <p className="text-xs text-gray-500">AI akan membaca dan tukar isi kandungan web kepada format Q&A.</p>
              </div>

              <div className="space-y-2 flex-1 flex flex-col mt-4">
                <label className="text-sm font-semibold text-gray-700">System Prompt (Prompt Sistem)</label>
                <textarea
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="w-full flex-1 min-h-[150px] px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none font-mono text-sm leading-relaxed"
                  placeholder="Anda adalah seorang doktor perubatan yang menjawab dalam Bahasa Melayu rasmi..."
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-gray-700">Dataset Format Few-Shot (Q&A)</label>
                <button
                  onClick={addExample}
                  className="flex items-center gap-1 text-sm text-blue-600 font-medium hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg"
                >
                  <Plus size={16} /> Tambah
                </button>
              </div>
              
              <div className="h-[400px] overflow-y-auto pr-2 space-y-4 border border-gray-100 rounded-xl p-2 bg-gray-50/50">
                {examples.map((ex, idx) => (
                  <div key={idx} className="bg-white border text-sm border-gray-200 rounded-xl p-4 space-y-3 relative group">
                    <button
                      onClick={() => removeExample(idx)}
                      className="absolute top-2 right-2 p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition"
                      title="Padam"
                    >
                      <Trash2 size={16} />
                    </button>
                    
                    <div>
                      <span className="text-xs font-bold text-gray-500 uppercase mb-1 block">Arahan Pengguna:</span>
                      <textarea
                        value={ex.user}
                        onChange={(e) => updateExample(idx, 'user', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none h-[60px]"
                        placeholder="Cth: Apakah itu fotosintesis?"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-green-600 uppercase mb-1 block">Jawapan Model:</span>
                      <textarea
                        value={ex.assistant}
                        onChange={(e) => updateExample(idx, 'assistant', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none h-[80px]"
                        placeholder="Cth: Fotosintesis adalah proses di mana..."
                      />
                    </div>
                  </div>
                ))}
                {examples.length === 0 && (
                  <div className="text-center py-10 text-gray-500 text-sm">
                    Tiada contoh. Tambah contoh untuk mempertingkatkan kemahiran model (Few-shot learning).
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <button
            onClick={downloadJsonl}
            className="flex items-center gap-2 px-5 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-100 transition font-medium text-sm shadow-sm"
          >
            <Download size={18} />
            <span>Muat Turun .jsonl (Untuk LoRA Train)</span>
          </button>
          
          <button
            onClick={createModelfile}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition font-medium shadow-sm disabled:opacity-50"
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            <span>{isLoading ? 'Sedang Mencipta...' : 'Simpan & Guna (Modelfile)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
