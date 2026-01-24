
import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import { X, Upload, AlertCircle, ArrowRight, Book, Layers, Settings, FileJson, CheckCircle } from './ui/Icons';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onImport: (project: Project) => void;
}

const ImportModal: React.FC<Props> = ({ isOpen, onClose, onImport }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [jsonText, setJsonText] = useState('');
  const [parsedProject, setParsedProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setJsonText('');
      setParsedProject(null);
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleValidate = () => {
    try {
      if (!jsonText.trim()) {
        setError("Please paste the JSON content.");
        return;
      }
      
      const parsed = JSON.parse(jsonText);
      
      // Validation
      if (!parsed.book || !parsed.compiler_version) {
        throw new Error("Invalid project structure. Missing 'book' or 'compiler_version'.");
      }

      setParsedProject(parsed as Project);
      setError(null);
      setStep(2);
    } catch (e: any) {
      setError(e.message || "Invalid JSON syntax. Please check your input.");
    }
  };

  const handleFinalImport = () => {
    if (parsedProject) {
      onImport(parsedProject);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 transition-all">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header with Stepper */}
        <div className="bg-slate-50 border-b border-slate-100 p-6">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-xl font-bold text-slate-800">Import Project</h3>
                    <p className="text-sm text-slate-500">Load a project configuration from JSON</p>
                </div>
                <button 
                    onClick={onClose} 
                    className="text-slate-400 hover:text-slate-600 hover:bg-slate-200 p-2 rounded-full transition-colors"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Stepper Indicators */}
            <div className="flex items-center gap-4">
                <div className={`flex items-center gap-2 ${step >= 1 ? 'text-brand-600' : 'text-slate-400'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 
                        ${step >= 1 ? 'border-brand-600 bg-brand-50' : 'border-slate-300 bg-white'}`}>
                        1
                    </div>
                    <span className="text-sm font-medium">Source Data</span>
                </div>
                <div className={`h-px w-12 ${step >= 2 ? 'bg-brand-600' : 'bg-slate-300'}`}></div>
                <div className={`flex items-center gap-2 ${step >= 2 ? 'text-brand-600' : 'text-slate-400'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 
                        ${step >= 2 ? 'border-brand-600 bg-brand-50' : 'border-slate-300 bg-white'}`}>
                        2
                    </div>
                    <span className="text-sm font-medium">Review & Import</span>
                </div>
            </div>
        </div>
        
        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-white">
            {step === 1 && (
                <div className="space-y-4 h-full flex flex-col">
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
                        <FileJson className="text-blue-600 mt-0.5 flex-shrink-0" size={18} />
                        <div>
                            <p className="text-sm text-blue-800 font-medium">Paste Configuration</p>
                            <p className="text-xs text-blue-600 mt-1">
                                Paste the raw content of your <code className="font-mono bg-blue-100 px-1 rounded">project.json</code> file below. 
                                This creates a full snapshot of your book settings and pages.
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-md flex items-center gap-2 animate-in slide-in-from-top-2">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <textarea 
                        className="flex-1 w-full min-h-[200px] p-4 font-mono text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none resize-none transition-all placeholder-slate-400"
                        placeholder='{ "compiler_version": "1.0.0", "book": { ... } }'
                        value={jsonText}
                        onChange={(e) => {
                            setJsonText(e.target.value);
                            if (error) setError(null);
                        }}
                        spellCheck={false}
                        autoFocus
                    />
                </div>
            )}

            {step === 2 && parsedProject && (
                <div className="space-y-6">
                    <div className="text-center space-y-2 py-4">
                        <div className="mx-auto w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
                            <CheckCircle size={24} />
                        </div>
                        <h4 className="text-lg font-semibold text-slate-800">Valid Configuration Found</h4>
                        <p className="text-sm text-slate-500">Ready to import "{parsedProject.book.metadata.title}"</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                            <div className="flex items-center gap-2 text-slate-500 mb-2">
                                <Book size={14} />
                                <span className="text-xs font-semibold uppercase tracking-wider">Project Info</span>
                            </div>
                            <div className="space-y-1">
                                <div className="text-sm font-medium text-slate-800 truncate">{parsedProject.book.metadata.title}</div>
                                <div className="text-xs text-slate-500">by {parsedProject.book.metadata.author}</div>
                                <div className="text-xs text-slate-400 mt-2">v{parsedProject.compiler_version}</div>
                            </div>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                            <div className="flex items-center gap-2 text-slate-500 mb-2">
                                <Layers size={14} />
                                <span className="text-xs font-semibold uppercase tracking-wider">Content Stats</span>
                            </div>
                            <div className="space-y-1">
                                <div className="text-sm font-medium text-slate-800">{parsedProject.book.content.pages.length} Pages</div>
                                <div className="text-xs text-slate-500">{parsedProject.book.content.sections.length} Sections</div>
                                <div className="text-xs text-slate-500 mt-2">{parsedProject.book.trim.size} Trim</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-orange-50 border border-orange-100 rounded-lg p-4 flex gap-3">
                        <AlertCircle className="text-orange-600 shrink-0" size={18} />
                        <div className="text-sm text-orange-800">
                            <span className="font-semibold">Warning:</span> Importing this project will completely overwrite your current workspace. This action cannot be undone.
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center rounded-b-xl">
            {step === 1 ? (
                <>
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleValidate}
                        disabled={!jsonText.trim()}
                        className="px-6 py-2 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                    >
                        Review Configuration <ArrowRight size={16} />
                    </button>
                </>
            ) : (
                <>
                    <button 
                        onClick={() => setStep(1)}
                        className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                    >
                        Back
                    </button>
                    <button 
                        onClick={handleFinalImport}
                        className="px-6 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md shadow-sm transition-all flex items-center gap-2"
                    >
                        <Upload size={16} /> Confirm Import
                    </button>
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
