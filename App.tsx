
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Tab, ProcessingResult } from './types';
import { processHtmlTemplate } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Template);
  const [template, setTemplate] = useState<string>('<!DOCTYPE html>\n<html>\n<head>\n  <title>My Template</title>\n</head>\n<body>\n  <h1 class="text-blue-500">Welcome to [Your Brand]</h1>\n  <p>Our company specializes in [Service].</p>\n</body>\n</html>');
  const [contentDesc, setContentDesc] = useState<string>('Replace [Your Brand] with "Lumina Tech" and [Service] with "AI-driven cloud solutions for sustainable energy".');
  const [result, setResult] = useState<ProcessingResult>({ html: '', status: 'idle' });
  const previewRef = useRef<HTMLIFrameElement>(null);

  const handleProcess = async () => {
    setResult({ html: '', status: 'processing' });
    setActiveTab(Tab.Preview);
    try {
      const updatedHtml = await processHtmlTemplate(template, contentDesc);
      setResult({ html: updatedHtml, status: 'success' });
    } catch (err: any) {
      setResult({ html: '', status: 'error', errorMessage: err.message });
    }
  };

  const handleDownload = () => {
    if (!result.html) return;
    const blob = new Blob([result.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'updated-page.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result.html);
    alert('HTML copied to clipboard!');
  };

  // Update preview iframe
  useEffect(() => {
    if (result.status === 'success' && previewRef.current) {
      const doc = previewRef.current.contentDocument || previewRef.current.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(result.html);
        doc.close();
      }
    }
  }, [result]);

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100 overflow-hidden font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <i className="fas fa-magic text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Magic HTML Filler</h1>
            <p className="text-xs text-slate-400">Preserve design, swap content</p>
          </div>
        </div>
        <div className="flex gap-3">
          {result.status === 'success' && (
            <>
              <button 
                onClick={handleCopy}
                className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-sm font-medium rounded-md transition-colors"
              >
                <i className="fas fa-copy"></i> Copy HTML
              </button>
              <button 
                onClick={handleDownload}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-sm font-medium rounded-md transition-colors"
              >
                <i className="fas fa-download"></i> Download
              </button>
            </>
          )}
          <button 
            onClick={handleProcess}
            disabled={result.status === 'processing'}
            className={`flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 text-sm font-bold rounded-md transition-all transform active:scale-95`}
          >
            {result.status === 'processing' ? (
              <>
                <i className="fas fa-spinner fa-spin"></i> Processing...
              </>
            ) : (
              <>
                <i className="fas fa-rocket"></i> Generate Page
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <aside className="w-20 bg-slate-800 border-r border-slate-700 flex flex-col items-center py-6 gap-8">
          <TabButton 
            active={activeTab === Tab.Template} 
            onClick={() => setActiveTab(Tab.Template)} 
            icon="fa-code" 
            label="Template" 
          />
          <TabButton 
            active={activeTab === Tab.Content} 
            onClick={() => setActiveTab(Tab.Content)} 
            icon="fa-file-alt" 
            label="Content" 
          />
          <TabButton 
            active={activeTab === Tab.Preview} 
            onClick={() => setActiveTab(Tab.Preview)} 
            icon="fa-eye" 
            label="Preview" 
          />
        </aside>

        {/* Editor Area */}
        <section className="flex-1 relative flex flex-col bg-slate-900">
          {activeTab === Tab.Template && (
            <div className="flex-1 flex flex-col p-6 animate-fadeIn">
              <label className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">HTML Template</label>
              <textarea 
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                spellCheck={false}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-4 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none transition-all"
                placeholder="Paste your full HTML code here..."
              />
            </div>
          )}

          {activeTab === Tab.Content && (
            <div className="flex-1 flex flex-col p-6 animate-fadeIn">
              <label className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">New Content Instructions</label>
              <div className="mb-4 p-4 bg-indigo-900/20 border border-indigo-500/30 rounded-lg text-sm text-indigo-300">
                <i className="fas fa-info-circle mr-2"></i>
                Describe what should change. You can say "Change the main title to X", or "Replace all text with a professional bio for Jane Doe".
              </div>
              <textarea 
                value={contentDesc}
                onChange={(e) => setContentDesc(e.target.value)}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-4 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none transition-all"
                placeholder="Describe the new content to inject..."
              />
            </div>
          )}

          {activeTab === Tab.Preview && (
            <div className="flex-1 flex flex-col p-6 overflow-hidden animate-fadeIn">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Live Preview</label>
                {result.status === 'success' && (
                  <span className="text-xs text-emerald-400 flex items-center gap-1">
                    <i className="fas fa-check-circle"></i> Ready for deployment
                  </span>
                )}
              </div>
              <div className="flex-1 bg-white rounded-lg shadow-2xl overflow-hidden relative">
                {result.status === 'processing' && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      <i className="fas fa-wand-sparkles absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white"></i>
                    </div>
                    <p className="mt-4 font-medium text-slate-300">AI is magic-filling your template...</p>
                    <p className="text-xs text-slate-500 mt-1">This takes about 10-20 seconds</p>
                  </div>
                )}
                
                {result.status === 'error' && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/80 text-center px-4">
                    <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
                    <h3 className="text-xl font-bold text-white mb-2">Something went wrong</h3>
                    <p className="text-slate-400 max-w-md">{result.errorMessage}</p>
                    <button 
                      onClick={handleProcess}
                      className="mt-6 px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-md font-medium transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                {result.status === 'idle' && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-800">
                    <i className="fas fa-play-circle text-slate-600 text-6xl mb-4"></i>
                    <p className="text-slate-400">Click "Generate Page" to see the magic</p>
                  </div>
                )}

                <iframe 
                  ref={previewRef}
                  title="Output Preview"
                  className="w-full h-full border-none bg-white"
                />
              </div>
            </div>
          )}
        </section>
      </main>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1.5 transition-all group ${active ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${active ? 'bg-indigo-900/50 shadow-lg shadow-indigo-900/20' : 'bg-slate-700/50 group-hover:bg-slate-700'}`}>
      <i className={`fas ${icon} text-lg`}></i>
    </div>
    <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
