import React from 'react';
import { Project } from '../types';

interface Props {
  project: Project;
  onChange: (p: Project) => void;
}

const SpecsEditor: React.FC<Props> = ({ project, onChange }) => {
  const { trim, pagination } = project.book;

  const updateTrim = (key: string, value: any) => {
    onChange({
      ...project,
      book: {
        ...project.book,
        trim: { ...project.book.trim, [key]: value }
      }
    });
  };

  const updatePagination = (key: string, value: any) => {
    onChange({
      ...project,
      book: {
        ...project.book,
        pagination: { ...project.book.pagination, [key]: value }
      }
    });
  };

  const updatePageNum = (key: string, value: any) => {
    onChange({
        ...project,
        book: {
            ...project.book,
            pagination: {
                ...project.book.pagination,
                page_numbering: {
                    ...project.book.pagination.page_numbering,
                    [key]: value
                }
            }
        }
    })
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-slate-200">
      
      {/* Trim Section */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          Trim & Dimensions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Units</label>
            <div className="flex rounded-md shadow-sm" role="group">
                <button 
                    onClick={() => updateTrim('units', 'in')}
                    className={`px-4 py-2 text-sm font-medium border rounded-l-lg ${trim.units === 'in' ? 'bg-brand-50 text-brand-700 border-brand-200' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}>
                    Inches (in)
                </button>
                <button 
                    onClick={() => updateTrim('units', 'mm')}
                    className={`px-4 py-2 text-sm font-medium border -ml-px rounded-r-lg ${trim.units === 'mm' ? 'bg-brand-50 text-brand-700 border-brand-200' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}>
                    Millimeters (mm)
                </button>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Trim Size</label>
            <select
                value={trim.size}
                onChange={(e) => updateTrim('size', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
            >
                <option value="8.5x11">Letter (8.5 x 11)</option>
                <option value="6x9">Trade (6 x 9)</option>
                <option value="8x10">8 x 10</option>
                <option value="8.5x8.5">Square (8.5 x 8.5)</option>
                <option value="A4">A4</option>
                <option value="custom">Custom</option>
            </select>
          </div>
        </div>

        {trim.size === 'custom' && (
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-md">
                <div>
                    <label className="text-xs text-slate-500">Width ({trim.units})</label>
                    <input type="number" className="w-full p-2 border rounded" placeholder="Width" />
                </div>
                <div>
                    <label className="text-xs text-slate-500">Height ({trim.units})</label>
                    <input type="number" className="w-full p-2 border rounded" placeholder="Height" />
                </div>
            </div>
        )}
      </section>

      {/* Pagination Section */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          Pagination
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Sidedness</label>
                <select
                    value={pagination.sidedness}
                    onChange={(e) => updatePagination('sidedness', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                >
                    <option value="single-sided">Single Sided (Best for Markers)</option>
                    <option value="double-sided">Double Sided</option>
                </select>
            </div>

            <div className="flex items-center space-x-3 pt-6">
                <input 
                    type="checkbox" 
                    id="blank_backs"
                    checked={pagination.insert_blank_backs}
                    onChange={(e) => updatePagination('insert_blank_backs', e.target.checked)}
                    className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-gray-300 rounded"
                />
                <label htmlFor="blank_backs" className="text-sm text-slate-700">
                    Insert blank pages after art (Prevents bleed-through)
                </label>
            </div>
        </div>

        <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Page Numbering</span>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={pagination.page_numbering.enabled}
                        onChange={(e) => updatePageNum('enabled', e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                </label>
            </div>

            {pagination.page_numbering.enabled && (
                <div className="grid grid-cols-3 gap-4">
                     <div>
                        <label className="text-xs text-slate-500 block mb-1">Position</label>
                        <select 
                            value={pagination.page_numbering.position}
                            onChange={(e) => updatePageNum('position', e.target.value)}
                            className="w-full p-2 text-sm border rounded"
                        >
                            <option value="bottom-center">Bottom Center</option>
                            <option value="bottom-right">Bottom Right</option>
                            <option value="bottom-left">Bottom Left</option>
                        </select>
                     </div>
                     <div>
                        <label className="text-xs text-slate-500 block mb-1">Start At</label>
                        <input 
                            type="number" 
                            value={pagination.page_numbering.start_at}
                            onChange={(e) => updatePageNum('start_at', parseInt(e.target.value))}
                            className="w-full p-2 text-sm border rounded" 
                        />
                     </div>
                     <div>
                        <label className="text-xs text-slate-500 block mb-1">Format</label>
                        <input 
                            type="text" 
                            value={pagination.page_numbering.format}
                            onChange={(e) => updatePageNum('format', e.target.value)}
                            className="w-full p-2 text-sm border rounded" 
                            placeholder="{n}" 
                        />
                     </div>
                </div>
            )}
        </div>
      </section>
    </div>
  );
};

export default SpecsEditor;