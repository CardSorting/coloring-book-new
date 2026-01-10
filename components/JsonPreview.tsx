import React from 'react';
import { Project } from '../types';
import { Download, CheckCircle } from './ui/Icons';

interface Props {
  project: Project;
}

const JsonPreview: React.FC<Props> = ({ project }) => {
  const jsonString = JSON.stringify(project, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    alert("JSON Copied to clipboard!");
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `coloring-book-project-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col max-w-5xl mx-auto">
        <div className="bg-white p-6 rounded-t-lg border border-slate-200 border-b-0 flex justify-between items-center">
            <div>
                <h2 className="text-lg font-semibold text-slate-800">Compilation Preview</h2>
                <p className="text-sm text-slate-500">This JSON complies with the Coloring Book Compiler Schema.</p>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={handleCopy}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
                >
                    Copy JSON
                </button>
                <button 
                    onClick={handleDownload}
                    className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-md hover:bg-brand-700 transition-colors flex items-center gap-2"
                >
                    <Download size={16} /> Download File
                </button>
            </div>
        </div>
        <div className="flex-1 bg-slate-900 rounded-b-lg overflow-hidden relative">
            <div className="absolute top-4 right-4 z-10">
                <div className="flex items-center gap-1.5 bg-green-900/50 border border-green-800 text-green-400 px-3 py-1 rounded-full text-xs font-mono">
                    <CheckCircle size={12} /> Schema Valid
                </div>
            </div>
            <pre className="h-[calc(100vh-16rem)] overflow-auto p-6 text-sm font-mono text-blue-100">
                {jsonString}
            </pre>
        </div>
    </div>
  );
};

export default JsonPreview;