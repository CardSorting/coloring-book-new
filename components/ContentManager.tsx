
import React, { useState } from 'react';
import { Project, Section, Page } from '../types';
import { Plus, Trash2, LayoutTemplate, ImageIcon, Wand2, ChevronDown, ChevronRight, Layers, Loader2 } from './ui/Icons';
import { generateBookIdeas, generatePageImage } from '../services/geminiService';

interface Props {
  project: Project;
  onChange: (p: Project) => void;
}

const ContentManager: React.FC<Props> = ({ project, onChange }) => {
  const { content } = project.book;
  const [activeSection, setActiveSection] = useState<string | null>(content.sections[0]?.id || null);
  const [generating, setGenerating] = useState(false);
  const [ideaPrompt, setIdeaPrompt] = useState("");
  const [generatingImageId, setGeneratingImageId] = useState<string | null>(null);

  const handleAddPage = (sectionId: string) => {
    const newPage: Page = {
      id: `p_${Date.now()}`,
      section_id: sectionId,
      kind: 'coloring_page',
      title: 'New Page',
      art: {
        source: 'generated',
        prompt: ''
      }
    };
    
    onChange({
      ...project,
      book: {
        ...project.book,
        content: {
          ...project.book.content,
          pages: [...project.book.content.pages, newPage]
        }
      }
    });
  };

  const handleRemovePage = (pageId: string) => {
      onChange({
          ...project,
          book: {
              ...project.book,
              content: {
                  ...project.book.content,
                  pages: project.book.content.pages.filter(p => p.id !== pageId)
              }
          }
      });
  };

  const handleUpdatePage = (pageId: string, updates: Partial<Page>) => {
    onChange({
        ...project,
        book: {
            ...project.book,
            content: {
                ...project.book.content,
                pages: project.book.content.pages.map(p => p.id === pageId ? { ...p, ...updates } : p)
            }
        }
    });
  };

  const generateIdeas = async (sectionId: string) => {
    if (!ideaPrompt) return;
    setGenerating(true);
    try {
        const ideas = await generateBookIdeas(ideaPrompt, 5);
        const newPages = ideas.map((idea, idx) => ({
            ...idea,
            id: `p_gen_${Date.now()}_${idx}`,
            section_id: sectionId,
        } as Page));

        onChange({
            ...project,
            book: {
                ...project.book,
                content: {
                    ...project.book.content,
                    pages: [...project.book.content.pages, ...newPages]
                }
            }
        });
        setIdeaPrompt("");
    } catch (e) {
        alert("Failed to generate ideas. Check API Key.");
    } finally {
        setGenerating(false);
    }
  };

  const handleGenerateImage = async (page: Page) => {
    if (!page.art?.prompt) return;
    setGeneratingImageId(page.id);
    try {
      const imageUrl = await generatePageImage(page.art.prompt);
      handleUpdatePage(page.id, {
        art: {
          ...page.art,
          imageUrl: imageUrl,
          source: 'generated'
        }
      });
    } catch (e) {
      console.error(e);
      alert("Failed to generate image. Please try again.");
    } finally {
      setGeneratingImageId(null);
    }
  };

  return (
    <div className="flex h-[calc(100vh-12rem)] bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        
      {/* Sidebar: Sections */}
      <div className="w-64 border-r border-slate-100 bg-slate-50 flex flex-col">
        <div className="p-4 border-b border-slate-100 font-semibold text-slate-700 flex items-center gap-2">
            <Layers size={18} />
            Sections
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {content.sections.map(section => (
                <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium flex items-center justify-between group
                        ${activeSection === section.id ? 'bg-white shadow-sm text-brand-700 ring-1 ring-slate-200' : 'text-slate-600 hover:bg-slate-100'}
                    `}
                >
                    <span>{section.title}</span>
                    <span className="text-xs bg-slate-200 px-1.5 rounded-full text-slate-500">
                        {content.pages.filter(p => p.section_id === section.id).length}
                    </span>
                </button>
            ))}
        </div>
        <div className="p-3 border-t border-slate-100">
             <button className="w-full py-2 border border-dashed border-slate-300 rounded text-xs text-slate-500 hover:bg-white hover:text-brand-600 hover:border-brand-300 transition-colors flex items-center justify-center gap-1">
                <Plus size={14} /> Add Section
             </button>
        </div>
      </div>

      {/* Main Area: Page List */}
      <div className="flex-1 flex flex-col bg-slate-50/50">
        {activeSection ? (
            <>
                <div className="p-4 border-b border-slate-100 bg-white flex justify-between items-center">
                    <div>
                        <h3 className="font-medium text-slate-800">
                            {content.sections.find(s => s.id === activeSection)?.title}
                        </h3>
                        <p className="text-xs text-slate-500">Manage pages in this section</p>
                    </div>
                    
                    <div className="flex gap-2">
                        {/* AI Generator Input */}
                        <div className="flex bg-slate-100 rounded-md p-1 border border-slate-200">
                            <input 
                                type="text"
                                className="bg-transparent border-none text-xs px-2 focus:ring-0 w-48"
                                placeholder="Theme e.g. 'Space Robots'"
                                value={ideaPrompt}
                                onChange={(e) => setIdeaPrompt(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && generateIdeas(activeSection)}
                            />
                            <button 
                                onClick={() => generateIdeas(activeSection)}
                                disabled={generating || !ideaPrompt}
                                className={`p-1.5 rounded shadow-sm text-white transition-colors ${generating || !ideaPrompt ? 'bg-purple-300' : 'bg-purple-600 hover:bg-purple-700'}`}
                                title="Generate Ideas with Gemini"
                            >
                                {generating ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                            </button>
                        </div>

                        <button 
                            onClick={() => handleAddPage(activeSection)}
                            className="bg-brand-600 hover:bg-brand-700 text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1.5 shadow-sm transition-colors"
                        >
                            <Plus size={16} /> Add Page
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {content.pages.filter(p => p.section_id === activeSection).length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <LayoutTemplate className="mx-auto mb-3 opacity-50" size={48} />
                            <p>No pages in this section.</p>
                            <p className="text-sm mt-1">Add a page manually or use the AI wand to generate concepts.</p>
                        </div>
                    ) : (
                        content.pages.filter(p => p.section_id === activeSection).map(page => (
                            <div key={page.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow relative group">
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                    <button 
                                        onClick={() => handleRemovePage(page.id)}
                                        className="text-red-400 hover:text-red-600 p-1 bg-white rounded-full shadow-sm"
                                        title="Delete Page"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                
                                <div className="grid grid-cols-12 gap-4">
                                    {/* Thumbnail Placeholder or Image */}
                                    <div className="col-span-2 aspect-[3/4] bg-slate-100 rounded border border-slate-200 flex items-center justify-center text-slate-300 overflow-hidden relative">
                                        {page.art?.imageUrl ? (
                                            <img 
                                              src={page.art.imageUrl} 
                                              alt={page.title} 
                                              className="w-full h-full object-contain bg-white" 
                                            />
                                        ) : (
                                            <ImageIcon size={24} />
                                        )}
                                        {generatingImageId === page.id && (
                                            <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                                                <Loader2 size={24} className="animate-spin text-purple-600" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Content Editor */}
                                    <div className="col-span-10 space-y-3">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{page.kind.replace('_', ' ')}</span>
                                            {page.art?.source === 'generated' && (
                                                <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded border border-purple-200 flex items-center gap-0.5">
                                                    <Wand2 size={8} /> AI Generated
                                                </span>
                                            )}
                                        </div>

                                        <input 
                                            type="text" 
                                            className="block w-full text-lg font-medium text-slate-800 placeholder-slate-300 border-none focus:ring-0 p-0"
                                            value={page.title}
                                            onChange={(e) => handleUpdatePage(page.id, { title: e.target.value })}
                                            placeholder="Page Title"
                                        />

                                        <input 
                                            type="text" 
                                            className="block w-full text-sm text-slate-600 placeholder-slate-400 border-b border-slate-100 focus:border-brand-500 focus:ring-0 p-0 pb-1"
                                            value={page.caption || ''}
                                            onChange={(e) => handleUpdatePage(page.id, { caption: e.target.value })}
                                            placeholder="Caption or user instructions..."
                                        />

                                        {page.kind === 'coloring_page' && (
                                            <div className="bg-slate-50 p-3 rounded border border-slate-100 mt-2">
                                                <label className="text-xs font-semibold text-slate-500 mb-1 block">Image Prompt</label>
                                                <div className="flex gap-2">
                                                    <textarea 
                                                        className="w-full text-xs bg-white border border-slate-200 rounded p-2 text-slate-700 focus:ring-1 focus:ring-brand-500 focus:border-brand-500 outline-none resize-none"
                                                        rows={2}
                                                        value={page.art?.prompt || ''}
                                                        onChange={(e) => handleUpdatePage(page.id, { 
                                                            art: { ...page.art, source: 'generated', prompt: e.target.value } 
                                                        })}
                                                        placeholder="Describe the image to generate..."
                                                    />
                                                </div>
                                                <div className="flex justify-end mt-2">
                                                    <button 
                                                        onClick={() => handleGenerateImage(page)}
                                                        disabled={!page.art?.prompt || generatingImageId === page.id}
                                                        className={`text-xs px-3 py-1.5 rounded font-medium flex items-center gap-1.5 transition-colors
                                                            ${!page.art?.prompt || generatingImageId === page.id 
                                                                ? 'bg-purple-200 text-purple-400 cursor-not-allowed' 
                                                                : 'bg-purple-100 text-purple-700 hover:bg-purple-200 hover:text-purple-800 border border-purple-200'
                                                            }
                                                        `}
                                                    >
                                                        {generatingImageId === page.id ? (
                                                            <>
                                                                <Loader2 size={12} className="animate-spin" />
                                                                Generating...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Wand2 size={12} />
                                                                {page.art?.imageUrl ? 'Regenerate Art' : 'Generate Art'}
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </>
        ) : (
            <div className="flex items-center justify-center h-full text-slate-400">
                Select a section to manage pages
            </div>
        )}
      </div>
    </div>
  );
};

export default ContentManager;
