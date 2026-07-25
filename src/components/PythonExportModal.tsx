import React, { useState } from 'react';
import { Code2, X, Copy, Check, Download, Terminal, CheckCircle2 } from 'lucide-react';
import { PYTHON_PYGAME_OPENGL_CODE } from '../data/pythonScript';

interface PythonExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PythonExportModal: React.FC<PythonExportModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(PYTHON_PYGAME_OPENGL_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const blob = new Blob([PYTHON_PYGAME_OPENGL_CODE], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '3d_snake_pygame_opengl.py';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2">
            <Code2 className="w-6 h-6 text-indigo-400" />
            <h2 className="text-xl font-bold text-white font-mono tracking-tight">PYTHON (PYGAME + OPENGL) SOURCE CODE</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Banner */}
        <div className="bg-indigo-950/40 border-b border-indigo-500/30 px-6 py-3 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-indigo-200">
            <Terminal className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>Runs natively on desktop Python with Pygame, PyOpenGL & Cryptography.</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyCode}
              className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>

            <button
              onClick={handleDownloadFile}
              className="py-1.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .py</span>
            </button>
          </div>
        </div>

        {/* Code Content Box */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar bg-slate-950 text-slate-300 font-mono text-xs leading-relaxed">
          <pre className="whitespace-pre-wrap select-all">{PYTHON_PYGAME_OPENGL_CODE}</pre>
        </div>
      </div>
    </div>
  );
};
