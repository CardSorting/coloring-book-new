
import React, { useState } from 'react';
import { Project } from '../types';
import { X, Upload, AlertCircle } from './ui/Icons';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onImport: (project: Project) => void;
}

const ImportModal: React.FC<Props> = ({ isOpen, onClose, onImport }) => {
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleImport = () => {
    try {
      const parsed = JSON.parse(jsonText);
      
      // Basic validation
      if (!parsed.book || !parsed.compiler_version) {
        throw new Error("Invalid project structure. Missing 'book' or 'compiler_version'.");
      }

      onImport(parsed as Project);
      setJsonText('');
      setError(null);
      onClose();
    } catch (e: any) {
      setError(e.message || "Invalid JSON format");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Upload size={20} className="text-brand-600" /> 
            Import Project
          </h3>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 flex-1 overflow-hidden flex flex-col min-h-[300px]">
            <p className="text-sm text-slate-600 mb-4">
                Paste your <code className="text-xs bg-slate-100 border border-slate-200 px-1 py-0.5 rounded text-slate-700 font-mono">project.json</code> content below to load an existing configuration. This will overwrite your current project.
            </p>
            
            {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-md flex items-center gap-2">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            <textarea 
                className="flex-1 w-full p-4 font-mono text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none resize-none transition-all"
                placeholder='{ "compiler_version": "1.0.0", "book": { ... } }'
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                spellCheck={false}
            />
        </div>

        <div className="p-5 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50 rounded-b-xl">
            <button 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 bg-white border border-slate-200 rounded-md shadow-sm transition-colors"
            >
                Cancel
            </button>
            <button 
                onClick={handleImport}
                disabled={!jsonText.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
                <Upload size={16} />
                Import Project
            </button>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
