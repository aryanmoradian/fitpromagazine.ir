import React, { useState } from 'react';
import { ArticleMeta, ArticleStatus, Block, BlockType } from '../types';
import { Settings, Image as ImageIcon, Sparkles, Globe, Calendar, RefreshCw, Send, Archive, Clock, FileText, Search, AlertCircle, CheckCircle } from 'lucide-react';
import { generateSEOMetadata } from '../services/geminiService';
import MediaLibrary from './MediaLibrary';

interface SettingsPanelProps {
  meta: ArticleMeta;
  blocks: Block[];
  onChange: (field: keyof ArticleMeta, value: any) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ meta, blocks, onChange }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showMediaLib, setShowMediaLib] = useState(false);

  // SEO Checks
  const hasH1Block = blocks.some(b => b.type === BlockType.HEADING && b.data.level === 1);
  const imagesWithoutAlt = blocks.filter(b => b.type === BlockType.IMAGE && !b.data.alt).length;
  const titleLengthOk = meta.metaTitle.length > 0 && meta.metaTitle.length <= 60;
  const descLengthOk = meta.metaDescription.length > 0 && meta.metaDescription.length <= 160;

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    const result = await generateSEOMetadata(blocks, meta.title);
    setIsGenerating(false);

    if (result) {
      onChange('metaTitle', result.metaTitle);
      onChange('metaDescription', result.metaDescription);
      onChange('keywords', result.keywords);
      onChange('excerpt', result.excerpt);
    }
  };

  const handleImageSelect = (url: string) => {
    onChange('featuredImage', url);
    setShowMediaLib(false);
  };

  const handleInstantPublish = () => {
    const now = new Date();
    const localIso = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
    onChange('status', ArticleStatus.PUBLISHED);
    onChange('publishDate', localIso);
  };

  const handleDraft = () => {
    onChange('status', ArticleStatus.DRAFT);
  };
  
  const handleDateChange = (dateStr: string) => {
    onChange('publishDate', dateStr);
    const selectedDate = new Date(dateStr);
    const now = new Date();
    if (selectedDate > now) {
      onChange('status', ArticleStatus.SCHEDULED);
    } else if (meta.status === ArticleStatus.SCHEDULED) {
      onChange('status', ArticleStatus.PUBLISHED);
    }
  };

  const getStatusColor = () => {
    switch (meta.status) {
      case ArticleStatus.PUBLISHED: return 'bg-green-100 text-green-700 border-green-200';
      case ArticleStatus.SCHEDULED: return 'bg-purple-100 text-purple-700 border-purple-200';
      case ArticleStatus.DRAFT: return 'bg-gray-100 text-gray-700 border-gray-200';
      case ArticleStatus.ARCHIVED: return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-100';
    }
  };

  const getStatusLabel = () => {
    switch (meta.status) {
      case ArticleStatus.PUBLISHED: return 'منتشر شده';
      case ArticleStatus.SCHEDULED: return 'زمان‌بندی شده';
      case ArticleStatus.DRAFT: return 'پیش‌نویس';
      case ArticleStatus.ARCHIVED: return 'آرشیو شده';
    }
  };

  return (
    <div className="h-full bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-100 bg-gray-50">
        <h2 className="font-bold text-gray-800 flex items-center gap-2">
          <Settings size={18} />
          تنظیمات و انتشار
        </h2>
      </div>

      <div className="p-4 space-y-6">
        
        {/* Status Card */}
        <div className={`p-4 rounded-lg border ${getStatusColor()} flex items-center justify-between mb-2`}>
           <div className="font-bold text-sm flex items-center gap-2">
             {meta.status === ArticleStatus.PUBLISHED && <Send size={16}/>}
             {meta.status === ArticleStatus.SCHEDULED && <Clock size={16}/>}
             {meta.status === ArticleStatus.DRAFT && <FileText size={16}/>}
             {meta.status === ArticleStatus.ARCHIVED && <Archive size={16}/>}
             {getStatusLabel()}
           </div>
           <div className="text-xs font-mono opacity-70">
             {meta.status === ArticleStatus.SCHEDULED ? 'انتشار خودکار' : ''}
           </div>
        </div>

        {/* Workflow Actions */}
        <section className="space-y-3">
          <label className="block text-xs font-bold text-gray-700">عملیات انتشار</label>
          
          <div className="grid grid-cols-2 gap-2">
            {meta.status !== ArticleStatus.PUBLISHED && (
              <button 
                onClick={handleInstantPublish}
                className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Send size={16} /> انتشار فوری
              </button>
            )}

            {meta.status === ArticleStatus.PUBLISHED && (
              <button 
                onClick={handleDraft}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm transition-colors border border-gray-200"
              >
                بازگشت به پیش‌نویس
              </button>
            )}

            <select 
               value={meta.status}
               onChange={(e) => onChange('status', e.target.value)}
               className="col-span-1 bg-white border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value={ArticleStatus.DRAFT}>پیش‌نویس</option>
              <option value={ArticleStatus.SCHEDULED}>زمان‌بندی</option>
              <option value={ArticleStatus.PUBLISHED}>منتشر شده</option>
              <option value={ArticleStatus.ARCHIVED}>آرشیو</option>
            </select>
          </div>

          <div>
             <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
               <Calendar size={14}/> 
               {meta.status === ArticleStatus.PUBLISHED ? 'تاریخ انتشار' : 'زمان‌بندی انتشار'}
             </label>
             <input 
               type="datetime-local" 
               value={meta.publishDate}
               onChange={(e) => handleDateChange(e.target.value)}
               className="w-full border border-gray-300 rounded-lg p-2 text-sm text-left dir-ltr font-mono bg-gray-50 focus:bg-white transition-colors"
             />
             {meta.status === ArticleStatus.SCHEDULED && (
               <p className="text-[10px] text-purple-600 mt-1 mr-1">
                 مقاله در تاریخ فوق به صورت خودکار منتشر خواهد شد.
               </p>
             )}
          </div>
        </section>

        <hr className="border-gray-100" />

        {/* SEO Health Check - NEW SECTION */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1">
            <AlertCircle size={14} className={hasH1Block || imagesWithoutAlt > 0 ? "text-orange-500" : "text-green-500"} />
             بررسی سلامت سئو
          </h3>
          <div className="text-xs space-y-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
             <div className={`flex items-start gap-2 ${hasH1Block ? 'text-orange-600' : 'text-green-600'}`}>
                {hasH1Block ? <AlertCircle size={14} className="mt-0.5 shrink-0" /> : <CheckCircle size={14} className="mt-0.5 shrink-0" />}
                <span>
                  {hasH1Block 
                    ? 'هشدار: شما از تگ H1 در محتوا استفاده کرده‌اید. عنوان اصلی مقاله خود به عنوان H1 شناخته می‌شود.' 
                    : 'ساختار تیترها صحیح است.'}
                </span>
             </div>
             
             <div className={`flex items-start gap-2 ${imagesWithoutAlt > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                {imagesWithoutAlt > 0 ? <AlertCircle size={14} className="mt-0.5 shrink-0" /> : <CheckCircle size={14} className="mt-0.5 shrink-0" />}
                <span>
                  {imagesWithoutAlt > 0
                    ? `${imagesWithoutAlt} تصویر متن جایگزین (Alt) ندارند.` 
                    : 'همه تصاویر دارای متن جایگزین هستند.'}
                </span>
             </div>
          </div>
        </section>

        <hr className="border-gray-100" />

        {/* General Info */}
        <section className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">تصویر شاخص</label>
            <div 
              onClick={() => setShowMediaLib(true)}
              className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:bg-gray-50 cursor-pointer transition-colors relative group"
            >
              {meta.featuredImage ? (
                <>
                  <img src={meta.featuredImage} alt="Featured" className="w-full h-32 object-cover rounded mb-2" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                    <span className="text-white text-xs font-bold flex items-center gap-1"><RefreshCw size={12}/> تغییر</span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center text-gray-400 py-2">
                  <ImageIcon size={24} className="mb-1" />
                  <span className="text-xs">انتخاب تصویر</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">اسلاگ (URL)</label>
            <input 
              type="text" 
              value={meta.slug}
              onChange={(e) => onChange('slug', e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 text-sm text-left dir-ltr" 
              placeholder="my-article-slug"
            />
          </div>
        </section>

        <hr className="border-gray-100" />

        {/* Homepage Settings */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-gray-800">تنظیمات صفحه اصلی</h3>
          
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-600">نمایش در خانه</label>
            <input 
              type="checkbox" 
              checked={meta.showOnHomepage}
              onChange={(e) => onChange('showOnHomepage', e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded" 
            />
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div>
               <label className="block text-xs text-gray-500 mb-1">اولیت</label>
               <input 
                type="number" 
                value={meta.displayOrder}
                onChange={(e) => onChange('displayOrder', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded p-1.5 text-sm"
               />
            </div>
            <div>
               <label className="block text-xs text-gray-500 mb-1">استایل</label>
               <select 
                value={meta.displayStyle}
                onChange={(e) => onChange('displayStyle', e.target.value)}
                className="w-full border border-gray-300 rounded p-1.5 text-sm"
               >
                 <option value="card">کارت</option>
                 <option value="list">لیست</option>
                 <option value="slider">اسلایدر</option>
               </select>
            </div>
          </div>
        </section>

        <hr className="border-gray-100" />

        {/* SEO Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1">
              <Globe size={14} />
              سئو (SEO)
            </h3>
            <button 
              onClick={handleGenerateAI}
              disabled={isGenerating || blocks.length === 0}
              className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded flex items-center gap-1 hover:bg-purple-200 transition-colors disabled:opacity-50"
            >
              <Sparkles size={12} />
              {isGenerating ? 'در حال ساخت...' : 'تولید با هوش مصنوعی'}
            </button>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <Search size={12} />
              وضعیت ایندکس (Robots)
            </label>
            <select
              value={meta.metaRobots || 'index, follow'}
              onChange={(e) => onChange('metaRobots', e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 text-sm dir-ltr"
            >
              <option value="index, follow">Index, Follow</option>
              <option value="noindex, nofollow">NoIndex, NoFollow</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">عنوان متا (Title)</label>
            <input 
              type="text" 
              value={meta.metaTitle}
              onChange={(e) => onChange('metaTitle', e.target.value)}
              className={`w-full border rounded-lg p-2 text-sm ${titleLengthOk ? 'border-gray-300' : 'border-orange-300 focus:ring-orange-200'}`}
              maxLength={60}
            />
            <div className={`text-right text-[10px] mt-1 ${titleLengthOk ? 'text-gray-400' : 'text-orange-500'}`}>{meta.metaTitle.length}/60</div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">توضیحات متا (Description)</label>
            <textarea 
              value={meta.metaDescription}
              onChange={(e) => onChange('metaDescription', e.target.value)}
              className={`w-full border rounded-lg p-2 text-sm h-20 resize-none ${descLengthOk ? 'border-gray-300' : 'border-orange-300 focus:ring-orange-200'}`}
              maxLength={160}
            />
            <div className={`text-right text-[10px] mt-1 ${descLengthOk ? 'text-gray-400' : 'text-orange-500'}`}>{meta.metaDescription.length}/160</div>
          </div>
          
           <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">خلاصه (Excerpt)</label>
            <textarea 
              value={meta.excerpt}
              onChange={(e) => onChange('excerpt', e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 text-sm h-16 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">کلمات کلیدی</label>
            <input 
              type="text" 
              value={meta.keywords}
              onChange={(e) => onChange('keywords', e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 text-sm"
              placeholder="کلمه ۱، کلمه ۲..."
            />
          </div>
        </section>
      </div>
      
      {showMediaLib && (
        <MediaLibrary 
          onSelect={handleImageSelect} 
          onClose={() => setShowMediaLib(false)}
          allowedTypes={['image']}
        />
      )}
    </div>
  );
};

export default SettingsPanel;