
import React, { useState } from 'react';
import { Project } from '../types';
import { Wand2 } from './ui/Icons';
import { enhanceMetadata } from '../services/geminiService';

interface Props {
  project: Project;
  onChange: (p: Project) => void;
}

const MetadataEditor: React.FC<Props> = ({ project, onChange }) => {
  const { metadata } = project.book;
  const [loading, setLoading] = useState(false);

  const updateMetadata = (key: string, value: any) => {
    onChange({
      ...project,
      book: {
        ...project.book,
        metadata: {
          ...project.book.metadata,
          [key]: value
        }
      }
    });
  };

  const handleMagicFill = async () => {
    if (!metadata.title) return;
    setLoading(true);
    try {
        const result = await enhanceMetadata(metadata.title);
        
        let newAudience = metadata.audience;
        if (['kids', 'teens', 'adults', 'all-ages'].includes(result.audience)) {
            newAudience = result.audience;
        }

        onChange({
            ...project,
            book: {
                ...project.book,
                metadata: {
                    ...project.book.metadata,
                    subtitle: result.subtitle || project.book.metadata.subtitle,
                    keywords: result.keywords && Array.isArray(result.keywords) ? result.keywords : project.book.metadata.keywords,
                    audience: newAudience
                }
            }
        });
    } catch (e) {
        console.error(e);
        alert("Failed to generate metadata. Please check your API Key and try again.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-slate-200">
      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
        <h2 className="text-xl font-semibold text-slate-800">Book Metadata</h2>
        <div className="relative group">
            <button 
                onClick={handleMagicFill}
                disabled={loading || !metadata.title}
                className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md text-white transition-colors
                    ${loading || !metadata.title ? 'bg-purple-300 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700'}
                `}
            >
                <Wand2 size={16} />
                {loading ? "Magic Working..." : "Auto-Fill with AI"}
            </button>
            {!metadata.title && (
                <div className="absolute bottom-full mb-2 right-0 w-48 text-xs bg-slate-800 text-white p-2 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    Enter a Title first to enable AI generation.
                </div>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Title</label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
            value={metadata.title}
            onChange={(e) => updateMetadata('title', e.target.value)}
            placeholder="e.g. Galactic Cats"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Subtitle</label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
            value={metadata.subtitle || ''}
            onChange={(e) => updateMetadata('subtitle', e.target.value)}
            placeholder="e.g. A Cosmic Coloring Adventure"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Author</label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
            value={metadata.author}
            onChange={(e) => updateMetadata('author', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Language (BCP-47)</label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
            value={metadata.language}
            onChange={(e) => updateMetadata('language', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Audience</label>
          <select
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
            value={metadata.audience}
            onChange={(e) => updateMetadata('audience', e.target.value)}
          >
            <option value="kids">Kids</option>
            <option value="teens">Teens</option>
            <option value="adults">Adults</option>
            <option value="all-ages">All Ages</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Copyright Year</label>
          <input
            type="number"
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
            value={metadata.copyright_year || new Date().getFullYear()}
            onChange={(e) => updateMetadata('copyright_year', parseInt(e.target.value))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Keywords (Comma separated)</label>
        <textarea
          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all h-24 resize-none"
          value={metadata.keywords.join(', ')}
          onChange={(e) => updateMetadata('keywords', e.target.value.split(',').map(s => s.trim()))}
          placeholder="coloring, stress relief, art, mandala..."
        />
      </div>
    </div>
  );
};

export default MetadataEditor;
