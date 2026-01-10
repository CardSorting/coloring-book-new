
import React, { useState } from 'react';
import { Project, DEFAULT_PROJECT } from './types';
import MetadataEditor from './components/MetadataEditor';
import SpecsEditor from './components/SpecsEditor';
import ContentManager from './components/ContentManager';
import JsonPreview from './components/JsonPreview';
import ImportModal from './components/ImportModal';
import { Book, Settings, Layers, Download, Upload } from './components/ui/Icons';

function App() {
  const [project, setProject] = useState<Project>(DEFAULT_PROJECT);
  const [activeTab, setActiveTab] = useState<'metadata' | 'specs' | 'content' | 'export'>('metadata');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const navItems = [
    { id: 'metadata', label: 'Metadata', icon: Book },
    { id: 'specs', label: 'Specs & Layout', icon: Settings },
    { id: 'content', label: 'Pages & Content', icon: Layers },
    { id: 'export', label: 'Compile & Export', icon: Download },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'metadata':
        return <MetadataEditor project={project} onChange={setProject} />;
      case 'specs':
        return <SpecsEditor project={project} onChange={setProject} />;
      case 'content':
        return <ContentManager project={project} onChange={setProject} />;
      case 'export':
        return <JsonPreview project={project} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      <ImportModal 
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={(p) => {
            setProject(p);
            setActiveTab('metadata');
        }}
      />

      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl z-20 flex-shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-serif italic text-lg shadow-lg">C</span>
            ChromaCompile
          </h1>
          <p className="text-xs text-slate-500 mt-1 pl-10">Architect Edition v{project.compiler_version}</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
                  ${isActive 
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-900/20' 
                    : 'hover:bg-slate-800 hover:text-white'
                  }
                `}
              >
                <Icon size={18} className={isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <button 
            onClick={() => setIsImportModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors border border-slate-700"
          >
             <Upload size={14} /> Import JSON
          </button>

          <div className="bg-slate-800 rounded-lg p-3 text-xs text-slate-400">
            <p className="font-semibold text-slate-300 mb-1">Project Status</p>
            <div className="flex justify-between mb-1">
              <span>Pages</span>
              <span className="text-white">{project.book.content.pages.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Size</span>
              <span className="text-white">{project.book.trim.size}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10 flex-shrink-0">
          <h2 className="text-lg font-semibold text-slate-800">
            {navItems.find(i => i.id === activeTab)?.label}
          </h2>
          <div className="flex items-center gap-4">
             <div className="text-sm text-slate-500 hidden sm:block">
                {project.book.metadata.title || "Untitled Project"}
             </div>
             <div className="h-4 w-px bg-slate-300 hidden sm:block"></div>
             <button className="text-sm font-medium text-brand-600 hover:text-brand-700">
                Save Draft
             </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto bg-slate-50/50 p-8">
            <div className="max-w-6xl mx-auto h-full">
                {renderContent()}
            </div>
        </div>
      </main>
    </div>
  );
}

export default App;
