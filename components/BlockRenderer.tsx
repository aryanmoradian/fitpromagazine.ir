import React, { useState } from 'react';
import { Block, BlockType, HeadingLevel } from '../types';
import { Trash2, MoveUp, MoveDown, Copy, Image as ImageIcon, Link as LinkIcon, Mic, AlertTriangle, List, ListOrdered, Quote as QuoteIcon, MonitorPlay, GripVertical, Upload, Loader2 } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import MediaLibrary from './MediaLibrary';
import { uploadMedia } from '../services/storage';

interface BlockRendererProps {
  block: Block;
  index: number;
  totalBlocks: number;
  isSelected?: boolean;
  readOnly?: boolean;
  onSelect?: (id: string) => void;
  onUpdate?: (id: string, section: 'data' | 'settings', payload: any) => void;
  onDelete?: (id: string) => void;
  onMove?: (id: string, direction: 'up' | 'down') => void;
  onDuplicate?: (id: string) => void;
}

const BlockRenderer: React.FC<BlockRendererProps> = ({
  block, index, totalBlocks, isSelected = false, readOnly = false, onSelect, onUpdate, onDelete, onMove, onDuplicate
}) => {
  const [showMediaLib, setShowMediaLib] = useState(false);
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'audio'>('image');
  const [isUploading, setIsUploading] = useState(false);

  // DnD Sortable Hook
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id, disabled: readOnly });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleDataChange = (field: string, value: any) => {
    if (onUpdate && !readOnly) onUpdate(block.id, 'data', { [field]: value });
  };

  const handleSettingsChange = (field: string, value: any) => {
    if (onUpdate && !readOnly) onUpdate(block.id, 'settings', { [field]: value });
  };

  const openMediaLibrary = (type: 'image' | 'video' | 'audio') => {
    setMediaType(type);
    setShowMediaLib(true);
  };

  const handleMediaSelect = (url: string) => {
    handleDataChange('src', url);
    setShowMediaLib(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const media = await uploadMedia(file);
      handleDataChange('src', media.url);
      
      // Auto-fill title for audio if empty
      if (block.type === BlockType.AUDIO && !block.data.title) {
        handleDataChange('title', file.name.replace(/\.[^/.]+$/, ""));
      }
    } catch (error) {
      console.error("Upload failed", error);
      alert('خطا در آپلود فایل');
    } finally {
      setIsUploading(false);
    }
  };

  const renderContent = () => {
    // Default alignment from settings
    const alignClass = `text-${block.settings.align || 'right'}`;

    switch (block.type) {
      case BlockType.HEADING:
        if (readOnly) {
          const level = block.data.level || 2;
          const Tag = `h${level}` as React.ElementType;
          const sizes = {
            1: 'text-4xl font-black mb-6 mt-8',
            2: 'text-3xl font-bold mb-4 mt-8',
            3: 'text-2xl font-bold mb-3 mt-6',
            4: 'text-xl font-bold mb-2 mt-4',
            5: 'text-lg font-bold mb-2 mt-4',
            6: 'text-base font-bold mb-2 mt-4',
          };
          return <Tag className={`${sizes[level as 1|2|3|4|5|6]} ${alignClass} text-gray-900`}>{block.data.text}</Tag>;
        }
        return (
          <div className="space-y-2">
             <input
              type="text"
              value={block.data.text || ''}
              onChange={(e) => handleDataChange('text', e.target.value)}
              placeholder="عنوان تیتر..."
              className={`w-full bg-transparent border-none focus:ring-0 p-0 font-bold text-gray-800 placeholder-gray-300
                ${block.data.level === 1 ? 'text-4xl' : ''}
                ${block.data.level === 2 ? 'text-3xl' : ''}
                ${block.data.level === 3 ? 'text-2xl' : ''}
                ${block.data.level === 4 ? 'text-xl' : ''}
                ${block.data.level === 5 ? 'text-lg' : ''}
                ${block.data.level === 6 ? 'text-base' : ''}
                text-${block.settings.align || 'right'}
              `}
            />
            {isSelected && !readOnly && (
              <div className="flex gap-2 mt-2">
                <select 
                  value={block.data.level || 2} 
                  onChange={(e) => handleDataChange('level', parseInt(e.target.value))}
                  className="text-xs border rounded p-1"
                >
                  {[1, 2, 3, 4, 5, 6].map(l => <option key={l} value={l}>H{l}</option>)}
                </select>
                <select 
                  value={block.settings.align || 'right'} 
                  onChange={(e) => handleSettingsChange('align', e.target.value)}
                  className="text-xs border rounded p-1"
                >
                  <option value="right">راست</option>
                  <option value="center">وسط</option>
                  <option value="left">چپ</option>
                  <option value="justify">تراز</option>
                </select>
              </div>
            )}
          </div>
        );

      case BlockType.PARAGRAPH:
        if (readOnly) {
          return <p className={`text-gray-700 leading-8 mb-4 ${alignClass} whitespace-pre-line`}>{block.data.text}</p>;
        }
        return (
          <div className="space-y-2">
            <textarea
              value={block.data.text || ''}
              onChange={(e) => handleDataChange('text', e.target.value)}
              placeholder="متن پاراگراف خود را بنویسید..."
              rows={isSelected ? 4 : 2}
              className={`w-full bg-transparent border-none focus:ring-0 p-0 text-gray-700 leading-relaxed resize-none placeholder-gray-300 text-${block.settings.align || 'right'}`}
            />
            {isSelected && !readOnly && (
              <div className="flex gap-2 justify-end opacity-50 hover:opacity-100 transition-opacity">
                <select 
                  value={block.settings.align || 'justify'} 
                  onChange={(e) => handleSettingsChange('align', e.target.value)}
                  className="text-xs border rounded p-1 bg-gray-50"
                >
                  <option value="right">راست</option>
                  <option value="justify">تراز</option>
                  <option value="left">چپ</option>
                </select>
              </div>
            )}
          </div>
        );

      case BlockType.LIST:
        const isOrdered = block.settings.style === 'ordered';
        const ListTag = isOrdered ? 'ol' : 'ul';
        const listStyle = isOrdered ? 'list-decimal' : 'list-disc';
        
        if (readOnly) {
          return (
            <ListTag className={`${listStyle} list-inside space-y-2 text-gray-700 leading-relaxed pr-4 mb-6`}>
              {(block.data.items || []).map((item: string, i: number) => (
                <li key={i}>{item}</li>
              ))}
            </ListTag>
          );
        }
        
        // Edit Mode
        const items = block.data.items || [''];
        const updateItem = (idx: number, val: string) => {
          const newItems = [...items];
          newItems[idx] = val;
          handleDataChange('items', newItems);
        };
        const addItem = (idx: number) => {
          const newItems = [...items];
          newItems.splice(idx + 1, 0, '');
          handleDataChange('items', newItems);
        };
        const removeItem = (idx: number) => {
          if (items.length === 1) return;
          const newItems = items.filter((_:any, i:number) => i !== idx);
          handleDataChange('items', newItems);
        };

        return (
          <div className="space-y-2 mb-4">
             {items.map((item: string, i: number) => (
               <div key={i} className="flex items-center gap-2">
                 <span className="text-gray-400 w-6 text-center shrink-0 select-none">{isOrdered ? `${i+1}.` : '•'}</span>
                 <input
                   type="text"
                   value={item}
                   onChange={(e) => updateItem(i, e.target.value)}
                   onKeyDown={(e) => {
                     if(e.key === 'Enter') {
                       e.preventDefault();
                       addItem(i);
                     } else if (e.key === 'Backspace' && item === '' && items.length > 1) {
                       e.preventDefault();
                       removeItem(i);
                     }
                   }}
                   className="flex-1 bg-transparent border-b border-gray-100 focus:border-blue-500 text-sm py-1 focus:ring-0"
                   placeholder="مورد لیست..."
                   autoFocus={isSelected && i === items.length - 1}
                 />
                 {isSelected && (
                    <button onClick={() => removeItem(i)} className="text-gray-300 hover:text-red-500"><Trash2 size={14}/></button>
                 )}
               </div>
             ))}
             {isSelected && (
                <div className="flex justify-end mt-2">
                  <div className="flex bg-gray-100 rounded p-1 gap-1">
                    <button 
                      onClick={() => handleSettingsChange('style', 'unordered')}
                      className={`p-1 rounded transition-colors ${!isOrdered ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-800'}`}
                      title="لیست معمولی"
                    ><List size={16}/></button>
                     <button 
                      onClick={() => handleSettingsChange('style', 'ordered')}
                      className={`p-1 rounded transition-colors ${isOrdered ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-800'}`}
                      title="لیست عددی"
                    ><ListOrdered size={16}/></button>
                  </div>
                </div>
             )}
          </div>
        );

      case BlockType.QUOTE:
        if (readOnly) {
          return (
             <blockquote className={`border-r-4 border-blue-500 pr-4 py-2 my-6 bg-gray-50 rounded-l-lg ${block.settings.align === 'center' ? 'text-center' : 'text-right'}`}>
               <p className="text-lg font-medium italic text-gray-800 mb-2">"{block.data.text}"</p>
               {block.data.author && <footer className="text-sm text-gray-500 font-bold">— {block.data.author}</footer>}
             </blockquote>
          )
        }
        return (
          <div className="relative p-4 bg-gray-50 rounded-lg border-r-4 border-blue-500 mb-4">
             <QuoteIcon className="absolute top-2 left-2 text-gray-200" size={24} />
             <div className="space-y-3">
               <textarea
                 value={block.data.text || ''}
                 onChange={(e) => handleDataChange('text', e.target.value)}
                 placeholder="متن نقل قول..."
                 className={`w-full bg-transparent border-none focus:ring-0 p-0 text-lg font-medium resize-none placeholder-gray-300 text-${block.settings.align || 'right'}`}
                 rows={2}
               />
               <input
                 type="text"
                 value={block.data.author || ''}
                 onChange={(e) => handleDataChange('author', e.target.value)}
                 placeholder="نام نویسنده / منبع"
                 className={`w-full bg-transparent border-t border-gray-200 pt-2 text-sm font-bold text-gray-500 focus:ring-0 border-x-0 border-b-0 text-${block.settings.align || 'right'}`}
               />
             </div>
             {isSelected && (
                <div className="flex justify-end gap-2 mt-2">
                   <select 
                    value={block.settings.align || 'center'} 
                    onChange={(e) => handleSettingsChange('align', e.target.value)}
                    className="text-xs border rounded p-1 bg-white"
                  >
                    <option value="right">راست</option>
                    <option value="center">وسط</option>
                  </select>
                </div>
             )}
          </div>
        );

      case BlockType.IMAGE:
        const imgSize = 
          block.settings.size === 'small' ? 'w-full md:w-1/3 mx-auto' : 
          block.settings.size === 'medium' ? 'w-full md:w-2/3 mx-auto' : 'w-full';
        
        return (
          <div className={`${imgSize} mb-6`}>
            {block.data.src ? (
              <figure className="relative group/image">
                <img src={block.data.src} alt={block.data.alt} className="w-full rounded-lg shadow-sm" loading="lazy" />
                {(block.data.caption || !readOnly) && (
                  readOnly ? 
                    <figcaption className="text-center text-sm text-gray-500 mt-2">{block.data.caption}</figcaption> :
                    <input 
                      type="text" 
                      value={block.data.caption || ''} 
                      onChange={(e) => handleDataChange('caption', e.target.value)}
                      placeholder="کپشن تصویر..."
                      className="w-full text-center text-sm text-gray-500 mt-2 bg-transparent border-none focus:ring-0"
                    />
                )}
                {isSelected && !readOnly && (
                   <button 
                     onClick={() => openMediaLibrary('image')} 
                     className="absolute top-2 right-2 bg-white/80 p-1.5 rounded-md hover:bg-white text-gray-700 shadow-sm opacity-0 group-hover/image:opacity-100 transition-opacity"
                   >
                     <ImageIcon size={16}/>
                   </button>
                )}
              </figure>
            ) : (
              !readOnly && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center text-gray-400 bg-gray-50 hover:bg-gray-100 transition-colors">
                  {isUploading ? (
                    <div className="flex flex-col items-center">
                       <Loader2 className="animate-spin text-blue-500 mb-2" size={32} />
                       <span className="text-sm">در حال آپلود...</span>
                    </div>
                  ) : (
                    <>
                      <ImageIcon size={32} className="mb-2" />
                      <span className="text-sm mb-4">انتخاب یا آپلود تصویر</span>
                      <div className="flex gap-2">
                        <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" id={`file-${block.id}`} />
                        <label htmlFor={`file-${block.id}`} className="cursor-pointer bg-blue-600 text-white px-4 py-2 border border-blue-600 rounded shadow-sm text-sm hover:bg-blue-700">آپلود مستقیم</label>
                        <button onClick={() => openMediaLibrary('image')} className="bg-white px-4 py-2 border rounded shadow-sm text-sm hover:text-blue-600">انتخاب از کتابخانه</button>
                      </div>
                    </>
                  )}
                </div>
              )
            )}
            {isSelected && !readOnly && block.data.src && (
              <div className="mt-2 flex gap-2">
                <input 
                  type="text" 
                  value={block.data.alt || ''} 
                  onChange={(e) => handleDataChange('alt', e.target.value)}
                  placeholder="متن جایگزین (Alt)"
                  className="flex-1 text-xs border rounded p-1"
                />
                <select 
                  value={block.settings.size || 'full'}
                  onChange={(e) => handleSettingsChange('size', e.target.value)}
                  className="text-xs border rounded p-1"
                >
                   <option value="small">کوچک</option>
                   <option value="medium">متوسط</option>
                   <option value="full">تمام عرض</option>
                </select>
              </div>
            )}
          </div>
        );

      case BlockType.VIDEO:
        return (
          <div className="w-full mb-6">
             {!block.data.src && !readOnly ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center bg-gray-50">
                  <div className="flex gap-4 mb-4">
                     <button 
                      onClick={() => handleDataChange('provider', 'upload')}
                      className={`px-3 py-1 rounded text-sm ${block.data.provider === 'upload' ? 'bg-blue-100 text-blue-700' : 'text-gray-500'}`}
                     >آپلود</button>
                     <button 
                      onClick={() => handleDataChange('provider', 'aparat')}
                      className={`px-3 py-1 rounded text-sm ${block.data.provider !== 'upload' ? 'bg-blue-100 text-blue-700' : 'text-gray-500'}`}
                     >لینک (Embed)</button>
                  </div>
                  
                  {block.data.provider !== 'upload' ? (
                     <div className="flex w-full max-w-md gap-2">
                       <input 
                        type="text" 
                        placeholder="لینک ویدیو..." 
                        className="flex-1 border rounded px-2 text-sm"
                        onBlur={(e) => handleDataChange('src', e.target.value)}
                       />
                       <button className="bg-blue-500 text-white p-2 rounded"><LinkIcon size={16}/></button>
                     </div>
                  ) : (
                    <div>
                      {isUploading ? (
                         <div className="flex flex-col items-center">
                            <Loader2 className="animate-spin text-blue-500 mb-2" size={24} />
                            <span className="text-sm">در حال آپلود...</span>
                         </div>
                      ) : (
                        <div className="flex gap-2">
                           <input type="file" accept="video/*" onChange={handleFileUpload} className="hidden" id={`vid-${block.id}`} />
                           <label htmlFor={`vid-${block.id}`} className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded shadow-sm text-sm hover:bg-blue-700">آپلود ویدیو</label>
                           <button onClick={() => openMediaLibrary('video')} className="bg-white px-4 py-2 border rounded shadow-sm text-sm hover:text-blue-600">انتخاب از کتابخانه</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
             ) : (
                block.data.src && (
                  <div 
                    className="bg-black rounded-lg flex items-center justify-center text-white overflow-hidden shadow-lg w-full relative group/video"
                    style={{ aspectRatio: block.data.ratio === '4:3' ? '4/3' : '16/9' }}
                  >
                    {block.data.provider === 'upload' ? (
                      <video src={block.data.src} controls={!block.settings.autoplay} autoPlay={block.settings.autoplay} className="w-full h-full" />
                    ) : (
                      <iframe 
                        src={block.data.src} 
                        className="w-full h-full" 
                        frameBorder="0" 
                        allowFullScreen 
                        title="video player"
                      />
                    )}
                    
                    {isSelected && !readOnly && block.data.provider === 'upload' && (
                       <button 
                         onClick={() => openMediaLibrary('video')} 
                         className="absolute top-2 right-2 bg-white/80 p-1.5 rounded-md hover:bg-white text-gray-700 shadow-sm opacity-0 group-hover/video:opacity-100 transition-opacity"
                       >
                         <Upload size={16}/>
                       </button>
                    )}
                  </div>
                )
             )}
             {readOnly ? (
               block.data.caption && <div className="text-center text-sm text-gray-500 mt-2">{block.data.caption}</div>
             ) : (
               <div className="mt-2 space-y-2">
                 <input 
                    type="text" 
                    value={block.data.caption || ''} 
                    onChange={(e) => handleDataChange('caption', e.target.value)}
                    placeholder="توضیح ویدیو..."
                    className="w-full text-center text-sm text-gray-500 bg-transparent border-none focus:ring-0"
                  />
                  {isSelected && (
                    <div className="flex items-center justify-center gap-4">
                       <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">نسبت تصویر:</span>
                          <select 
                            value={block.data.ratio || '16:9'} 
                            onChange={(e) => handleDataChange('ratio', e.target.value)}
                            className="text-xs border rounded p-1"
                          >
                             <option value="16:9">16:9</option>
                             <option value="4:3">4:3</option>
                          </select>
                       </div>
                      <label className="text-xs text-gray-500 flex items-center gap-1 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={block.settings.autoplay || false}
                          onChange={(e) => handleSettingsChange('autoplay', e.target.checked)}
                          className="rounded text-blue-600"
                        /> پخش خودکار
                      </label>
                    </div>
                  )}
               </div>
             )}
          </div>
        );

      case BlockType.AUDIO:
        return (
          <div className="bg-gray-50 p-4 rounded-lg flex items-start gap-4 mb-6 border border-gray-200">
             <div className="bg-blue-100 p-3 rounded-full text-blue-600 mt-1">
               <Mic size={24} />
             </div>
             <div className="flex-1 space-y-2">
               {readOnly ? (
                 <>
                   <div className="font-bold text-gray-800">{block.data.title}</div>
                   {block.data.caption && <div className="text-sm text-gray-500">{block.data.caption}</div>}
                 </>
               ) : (
                 <>
                   <input 
                      type="text" 
                      value={block.data.title || ''} 
                      onChange={(e) => handleDataChange('title', e.target.value)}
                      placeholder="عنوان فایل صوتی"
                      className="bg-transparent font-medium text-gray-800 w-full border-none p-0 focus:ring-0"
                    />
                    <input 
                      type="text" 
                      value={block.data.caption || ''} 
                      onChange={(e) => handleDataChange('caption', e.target.value)}
                      placeholder="توضیح کوتاه (اختیاری)"
                      className="bg-transparent text-sm text-gray-500 w-full border-none p-0 focus:ring-0"
                    />
                 </>
               )}
               
               {block.data.src ? (
                 <div className="relative group/audio">
                   <audio src={block.data.src} controls autoPlay={block.settings.autoplay} className="w-full h-8 mt-2" />
                   {isSelected && !readOnly && (
                     <button 
                       onClick={() => openMediaLibrary('audio')}
                       className="absolute -top-8 right-0 text-xs text-blue-600 hover:underline"
                     >
                       تغییر فایل
                     </button>
                   )}
                 </div>
               ) : (
                 !readOnly && (
                   <div className="flex items-center gap-2 mt-2">
                     {isUploading ? (
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                           <Loader2 className="animate-spin" size={16} /> آپلود...
                        </div>
                     ) : (
                       <>
                         <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" id={`aud-${block.id}`} />
                         <label htmlFor={`aud-${block.id}`} className="text-xs text-white bg-blue-600 px-3 py-1 rounded cursor-pointer hover:bg-blue-700">آپلود مستقیم</label>
                         <button onClick={() => openMediaLibrary('audio')} className="text-xs text-blue-600 bg-blue-50 border border-blue-200 px-3 py-1 rounded cursor-pointer hover:bg-blue-100">انتخاب از کتابخانه</button>
                       </>
                     )}
                   </div>
                 )
               )}
             </div>
          </div>
        );

      case BlockType.ALERT:
        const alertColors = {
          info: 'bg-blue-50 border-blue-200 text-blue-800',
          success: 'bg-green-50 border-green-200 text-green-800',
          warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
          error: 'bg-red-50 border-red-200 text-red-800',
        };
        const currentType = block.data.alertType || 'info';
        
        return (
          <div className={`p-4 rounded-lg border ${alertColors[currentType]} flex gap-3 mb-6`}>
             <AlertTriangle size={24} className="shrink-0 mt-1" />
             <div className="w-full">
               {readOnly ? (
                 <p className="text-inherit whitespace-pre-line leading-relaxed">{block.data.text}</p>
               ) : (
                 <textarea
                   value={block.data.text || ''}
                   onChange={(e) => handleDataChange('text', e.target.value)}
                   placeholder="متن هشدار/نکته..."
                   className="w-full bg-transparent border-none focus:ring-0 p-0 resize-none text-inherit placeholder-opacity-50"
                   rows={2}
                 />
               )}
               {isSelected && !readOnly && (
                 <div className="flex gap-2 mt-2">
                   {['info', 'success', 'warning', 'error'].map((t) => (
                     <button
                        key={t}
                        onClick={() => handleDataChange('alertType', t)}
                        className={`w-4 h-4 rounded-full border border-gray-300 ${
                          t === 'info' ? 'bg-blue-400' :
                          t === 'success' ? 'bg-green-400' :
                          t === 'warning' ? 'bg-yellow-400' : 'bg-red-400'
                        } ${currentType === t ? 'ring-2 ring-offset-1 ring-gray-400' : ''}`}
                     />
                   ))}
                 </div>
               )}
             </div>
          </div>
        );

        case BlockType.DIVIDER:
          return <hr className="border-t-2 border-gray-200 my-8" />;
        
        case BlockType.CTA:
          return (
            <div className="text-center py-6">
              {readOnly ? (
                <a href={block.data.ctaUrl || '#'} className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold hover:bg-blue-700 transition-colors shadow-lg inline-flex items-center gap-2">
                   {block.data.text}
                </a>
              ) : (
                <>
                <button className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold hover:bg-blue-700 transition-colors shadow-lg inline-flex items-center gap-2">
                  <input 
                    value={block.data.text || ''}
                    onChange={(e) => handleDataChange('text', e.target.value)}
                    placeholder="متن دکمه"
                    className="bg-transparent text-center text-white placeholder-blue-200 border-none focus:ring-0 p-0 w-32"
                  />
                </button>
                {isSelected && (
                  <div className="mt-2">
                    <input 
                      value={block.data.ctaUrl || ''}
                      onChange={(e) => handleDataChange('ctaUrl', e.target.value)}
                      placeholder="لینک مقصد (URL)..."
                      className="text-xs text-center border rounded p-1 w-1/2"
                    />
                  </div>
                )}
                </>
              )}
            </div>
          )

      default:
        return <div className="text-red-500">نوع بلاک ناشناخته</div>;
    }
  };

  return (
    <>
      <div 
        ref={setNodeRef}
        style={style}
        className={`group relative transition-all duration-200 ${
          !readOnly ? 
            (isSelected ? 'ring-2 ring-blue-500 rounded-lg p-1 mb-4' : 'hover:bg-gray-50 rounded-lg p-1 mb-4') 
            : 'mb-1'
          }`}
        onClick={() => !readOnly && onSelect && onSelect(block.id)}
      >
        {/* Side Actions (Visible on Hover/Select) ONLY IN EDIT MODE */}
        {!readOnly && (
          <div className={`absolute -right-10 top-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 ${isSelected ? 'opacity-100' : ''} transition-opacity`}>
            {/* Drag Handle */}
            <button {...attributes} {...listeners} className="p-1.5 bg-white border rounded shadow-sm hover:bg-gray-100 text-gray-500 cursor-grab active:cursor-grabbing" title="جابجایی">
              <GripVertical size={14} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDuplicate && onDuplicate(block.id); }} className="p-1.5 bg-white border rounded shadow-sm hover:bg-gray-100 text-blue-500">
              <Copy size={14} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDelete && onDelete(block.id); }} className="p-1.5 bg-white border rounded shadow-sm hover:bg-red-50 text-red-500">
              <Trash2 size={14} />
            </button>
          </div>
        )}

        <div className={!readOnly ? "px-4 py-2" : ""}>
          {renderContent()}
        </div>
      </div>
      
      {showMediaLib && (
        <MediaLibrary 
          onSelect={handleMediaSelect} 
          onClose={() => setShowMediaLib(false)}
          allowedTypes={[mediaType]}
        />
      )}
    </>
  );
};

export default React.memo(BlockRenderer);