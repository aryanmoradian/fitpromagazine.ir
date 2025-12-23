import React, { useState, useCallback, useEffect } from 'react';
import { Block, BlockType, ArticleMeta, ArticleStatus, Article } from '../types';
import Toolbox from './Toolbox';
import SettingsPanel from './SettingsPanel';
import HistoryPanel from './HistoryPanel';
import BlockRenderer from './BlockRenderer';
import ArticleRenderer from './ArticleRenderer';
import { Save, ArrowLeft, MonitorPlay, Loader2, CheckCircle2, Eye, Columns, PenTool, Calendar, History } from 'lucide-react';
import { createArticle, updateArticle, fetchAdminArticleById } from '../services/storage';

// DnD Imports
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface EditorProps {
  articleId?: string;
  onNavigate: (view: string) => void;
}

const initialMeta: ArticleMeta = {
  title: '',
  slug: '',
  excerpt: '',
  featuredImage: null,
  showOnHomepage: true,
  displayOrder: 0,
  displayStyle: 'card',
  metaTitle: '',
  metaDescription: '',
  metaRobots: 'index, follow',
  keywords: '',
  status: ArticleStatus.DRAFT,
  publishDate: new Date().toISOString().slice(0, 16),
  views: 0
};

const Editor: React.FC<EditorProps> = ({ articleId, onNavigate }) => {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [meta, setMeta] = useState<ArticleMeta>(initialMeta);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timestamps, setTimestamps] = useState<{createdAt?: string, updatedAt?: string}>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // View Modes
  const [viewMode, setViewMode] = useState<'edit' | 'split' | 'preview'>('edit');
  const [showHistory, setShowHistory] = useState(false);

  // DnD Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement required to start drag, prevents accidental drags on inputs
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const loadArticle = async () => {
      if (articleId) {
        setIsLoading(true);
        const existing = await fetchAdminArticleById(articleId);
        if (existing) {
          setBlocks(existing.content);
          const { content, id, createdAt, updatedAt, ...rest } = existing;
          setMeta(rest);
          setTimestamps({ createdAt, updatedAt });
        }
        setIsLoading(false);
      }
    };
    loadArticle();
  }, [articleId]);

  // Auto-save logic
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const autoSaveTimer = setTimeout(async () => {
       // Only auto-save if we have an ID (created) or at least a title to create one
       if (articleId || meta.title.length > 3) {
          handleSave(true);
       }
    }, 5000); // Auto-save after 5 seconds of inactivity

    return () => clearTimeout(autoSaveTimer);
  }, [blocks, meta, hasUnsavedChanges]);

  const markChanged = () => {
    setHasUnsavedChanges(true);
  };

  // --- Block Actions ---
  const handleAddBlock = (type: BlockType) => {
    let data = {};
    let settings = {};

    switch (type) {
      case BlockType.HEADING:
        data = { text: '', level: 2 };
        settings = { align: 'right' };
        break;
      case BlockType.PARAGRAPH:
        data = { text: '' };
        settings = { align: 'justify' };
        break;
      case BlockType.IMAGE:
        data = { src: '', alt: '', caption: '' };
        settings = { size: 'full' };
        break;
      case BlockType.VIDEO:
        data = { src: '', provider: 'upload', ratio: '16:9', caption: '' };
        settings = { autoplay: false };
        break;
      case BlockType.AUDIO:
        data = { src: '', title: '', caption: '' };
        settings = { autoplay: false };
        break;
      case BlockType.LIST:
        data = { items: [''] };
        settings = { style: 'unordered' };
        break;
      case BlockType.QUOTE:
        data = { text: '', author: '' };
        settings = { align: 'center' };
        break;
      case BlockType.ALERT:
        data = { text: '', alertType: 'info' };
        break;
      case BlockType.CTA:
        data = { text: 'کلیک کنید', ctaUrl: '' };
        break;
      case BlockType.DIVIDER:
        data = {};
        settings = {};
        break;
    }

    const newBlock: Block = {
      id: crypto.randomUUID(),
      type,
      data,
      settings
    };
    setBlocks(prev => [...prev, newBlock]);
    setSelectedBlockId(newBlock.id);
    markChanged();
  };

  const handleUpdateBlock = useCallback((id: string, section: 'data' | 'settings', payload: any) => {
    setBlocks(prev => prev.map(b => {
      if (b.id === id) {
        return {
          ...b,
          [section]: { ...b[section], ...payload }
        };
      }
      return b;
    }));
    markChanged();
  }, []);

  const handleDeleteBlock = useCallback((id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
    if (selectedBlockId === id) setSelectedBlockId(null);
    markChanged();
  }, [selectedBlockId]);

  const handleDuplicateBlock = useCallback((id: string) => {
    setBlocks(prev => {
      const blockToCopy = prev.find(b => b.id === id);
      if (!blockToCopy) return prev;
      const index = prev.findIndex(b => b.id === id);
      const newBlock = { ...blockToCopy, id: crypto.randomUUID() };
      const newBlocks = [...prev];
      newBlocks.splice(index + 1, 0, newBlock);
      return newBlocks;
    });
    markChanged();
  }, []);

  // DnD Handler
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      setBlocks((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
      markChanged();
    }
  };

  // --- Meta Actions ---
  const handleMetaChange = (field: keyof ArticleMeta, value: any) => {
    setMeta(prev => ({ ...prev, [field]: value }));
    markChanged();
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMeta(prev => ({ ...prev, title: e.target.value }));
    markChanged();
  };

  const handleSave = async (silent = false) => {
    if (!silent) setIsSaving(true);
    setError(null);
    const id = articleId || crypto.randomUUID();
    
    const article: Article = {
      id,
      ...meta,
      content: blocks,
      createdAt: timestamps.createdAt || '',
      updatedAt: timestamps.updatedAt || '' 
    };
    
    let result;
    if (articleId) {
       result = await updateArticle(articleId, article);
    } else {
       result = await createArticle(article);
    }

    if (!silent) setIsSaving(false);

    if (result.success) {
      setHasUnsavedChanges(false);
      setLastSaved(new Date());
      if (!articleId && !silent) {
        onNavigate('dashboard');
      }
    } else {
      if (!silent) setError(result.error || 'خطا در ذخیره‌سازی');
    }
  };

  // --- Restore Action ---
  const handleVersionRestore = (restoredArticle: Article) => {
    setBlocks(restoredArticle.content);
    const { content, id, createdAt, updatedAt, ...rest } = restoredArticle;
    setMeta(rest);
    setTimestamps({ createdAt, updatedAt });
    setHasUnsavedChanges(false); // Restore is considered "saved"
    setLastSaved(new Date());
  };

  // --- Preview Renderer ---
  const renderPreview = () => (
    <div className="bg-white min-h-full shadow-inner overflow-y-auto h-full dir-rtl">
      <div className="max-w-3xl mx-auto px-6 py-12">
         {/* Simulated Public Site Header for Preview */}
         {meta.featuredImage && (
            <img src={meta.featuredImage} alt={meta.title} className="w-full h-auto rounded-xl shadow-lg mb-8 object-cover max-h-[400px]" />
         )}
         <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">{meta.title || 'عنوان مقاله'}</h1>
         
         <div className="flex items-center gap-4 text-sm text-gray-500 mb-10 pb-6 border-b border-gray-100">
             <span className="flex items-center gap-1"><Calendar size={16}/> {meta.publishDate.replace('T', ' ')}</span>
             <span>•</span>
             <span>پیش‌نمایش زنده</span>
         </div>
  
         <div className="article-content">
            <ArticleRenderer blocks={blocks} />
         </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="flex flex-col items-center text-gray-500">
           <Loader2 className="animate-spin mb-2" size={32} />
           <span>در حال بارگذاری ویرایشگر...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      {/* LEFT: Toolbox (Hidden in Preview Mode) */}
      {viewMode !== 'preview' && !showHistory && (
        <div className="w-64 flex-shrink-0 h-full bg-white shadow-lg z-10 border-l border-gray-200">
          <Toolbox onAddBlock={handleAddBlock} />
        </div>
      )}

      {/* HISTORY PANEL (Overlays Left Side or pushes it) */}
      {showHistory && articleId && (
        <div className="h-full z-20 shadow-lg">
           <HistoryPanel 
             articleId={articleId} 
             onRestore={handleVersionRestore} 
             onClose={() => setShowHistory(false)} 
           />
        </div>
      )}

      {/* MIDDLE: Canvas & Preview */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-20">
          <div className="flex items-center gap-4">
             <button onClick={() => onNavigate('dashboard')} className="text-gray-500 hover:text-gray-800">
               <ArrowLeft size={20} />
             </button>
             <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${meta.status === ArticleStatus.PUBLISHED ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                {lastSaved && !hasUnsavedChanges && (
                  <span className="text-xs text-gray-400 flex items-center gap-1 mr-2">
                    <CheckCircle2 size={12} /> ذخیره شده
                  </span>
                )}
                {hasUnsavedChanges && (
                   <span className="text-xs text-orange-400 mr-2">تغییرات...</span>
                )}
             </div>

             {/* View Mode Switcher */}
             <div className="flex bg-gray-100 p-1 rounded-lg mr-4 border border-gray-200">
                <button 
                  onClick={() => setViewMode('edit')} 
                  className={`p-1.5 rounded-md flex items-center gap-2 text-xs font-medium transition-all ${viewMode === 'edit' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`} 
                  title="ویرایشگر"
                >
                  <PenTool size={16}/> <span>ویرایش</span>
                </button>
                <button 
                  onClick={() => setViewMode('split')} 
                  className={`p-1.5 rounded-md flex items-center gap-2 text-xs font-medium transition-all ${viewMode === 'split' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`} 
                  title="دو ستونی"
                >
                  <Columns size={16}/> <span>دو ستونی</span>
                </button>
                <button 
                  onClick={() => setViewMode('preview')} 
                  className={`p-1.5 rounded-md flex items-center gap-2 text-xs font-medium transition-all ${viewMode === 'preview' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`} 
                  title="پیش‌نمایش"
                >
                  <Eye size={16}/> <span>پیش‌نمایش</span>
                </button>
             </div>
          </div>
          
          <div className="flex gap-3">
             {articleId && (
               <button 
                 onClick={() => setShowHistory(!showHistory)} 
                 className={`p-2 rounded-lg transition-colors ${showHistory ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
                 title="تاریخچه تغییرات"
               >
                 <History size={20} />
               </button>
             )}
            <button 
              onClick={() => handleSave(false)} 
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg disabled:opacity-70"
            >
              {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} 
              {isSaving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </div>
        </header>

        {/* Content Area - Flex Container for Split View */}
        <div className="flex-1 flex overflow-hidden bg-gray-100 relative">
          
          {/* EDITOR PANE */}
          <div className={`
             flex-1 overflow-y-auto p-4 md:p-8 transition-all duration-300
             ${viewMode === 'preview' ? 'hidden' : 'block'}
             ${viewMode === 'split' ? 'w-1/2 border-l border-gray-200' : 'w-full'}
          `} onClick={() => setSelectedBlockId(null)}>
            
            <div className={`mx-auto bg-white min-h-[calc(100vh-8rem)] shadow-sm rounded-xl p-6 md:p-12 border border-gray-200 relative ${viewMode === 'split' ? 'max-w-none' : 'max-w-3xl'}`}>
              
              {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm text-center">
                  {error}
                </div>
              )}

              {/* Article Title Input */}
              <input
                type="text"
                placeholder="عنوان مقاله را اینجا بنویسید..."
                className="w-full text-3xl md:text-4xl font-black text-gray-900 placeholder-gray-300 border-none focus:ring-0 p-0 mb-8 bg-transparent"
                value={meta.title}
                onChange={handleTitleChange}
              />

              {/* Blocks Editor */}
              <DndContext 
                sensors={sensors} 
                collisionDetection={closestCenter} 
                onDragEnd={handleDragEnd}
              >
                <div className="space-y-4 min-h-[200px]">
                  {blocks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-gray-400 py-12 border-2 border-dashed border-gray-100 rounded-lg">
                      <MonitorPlay size={48} className="mb-4 text-gray-200" />
                      <p>هنوز محتوایی اضافه نکرده‌اید.</p>
                      <p className="text-sm mt-2">از ابزارهای سمت راست برای افزودن محتوا استفاده کنید.</p>
                    </div>
                  ) : (
                    <SortableContext 
                      items={blocks.map(b => b.id)} 
                      strategy={verticalListSortingStrategy}
                    >
                      {blocks.map((block, index) => (
                        <div key={block.id} onClick={(e) => e.stopPropagation()}>
                          <BlockRenderer
                            block={block}
                            index={index}
                            totalBlocks={blocks.length}
                            isSelected={selectedBlockId === block.id}
                            onSelect={setSelectedBlockId}
                            onUpdate={handleUpdateBlock}
                            onDelete={handleDeleteBlock}
                            onDuplicate={handleDuplicateBlock}
                          />
                        </div>
                      ))}
                    </SortableContext>
                  )}
                </div>
              </DndContext>
              
              <div className="mt-8 text-center">
                <span className="text-xs text-gray-400 bg-gray-50 px-3 py-1 rounded-full">پایان ویرایشگر</span>
              </div>
            </div>
          </div>

          {/* PREVIEW PANE */}
          {viewMode !== 'edit' && (
             <div className={`
                h-full overflow-hidden transition-all duration-300 bg-white
                ${viewMode === 'split' ? 'w-1/2 border-r border-gray-200' : 'w-full'}
             `}>
               {renderPreview()}
             </div>
          )}

        </div>
      </div>

      {/* RIGHT: Settings (Hidden in Preview Mode) */}
      {viewMode !== 'preview' && (
        <div className="w-80 flex-shrink-0 h-full bg-white shadow-lg border-r border-gray-200 z-10">
          <SettingsPanel meta={meta} blocks={blocks} onChange={handleMetaChange} />
        </div>
      )}
    </div>
  );
};

export default Editor;