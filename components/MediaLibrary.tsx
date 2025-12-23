import React, { useState, useEffect } from 'react';
import { Upload, X, Image as ImageIcon, Film, Music, Check, Loader2, Trash2 } from 'lucide-react';
import { fetchMedia, uploadMedia } from '../services/storage';
import { MediaFile } from '../types';

interface MediaLibraryProps {
  onSelect: (url: string) => void;
  onClose: () => void;
  allowedTypes?: ('image' | 'video' | 'audio')[];
}

const MediaLibrary: React.FC<MediaLibraryProps> = ({ onSelect, onClose, allowedTypes = ['image', 'video', 'audio'] }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'library'>('library');
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    setLoading(true);
    const data = await fetchMedia();
    // Filter based on allowed types if needed
    const filtered = data.filter(f => allowedTypes.includes(f.type));
    setFiles(filtered);
    setLoading(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic type check
    let type: 'image' | 'video' | 'audio' | null = null;
    if (file.type.startsWith('image/')) type = 'image';
    else if (file.type.startsWith('video/')) type = 'video';
    else if (file.type.startsWith('audio/')) type = 'audio';

    if (!type || !allowedTypes.includes(type)) {
      alert('نوع فایل مجاز نیست.');
      return;
    }

    setUploading(true);
    try {
      await uploadMedia(file);
      await loadMedia(); // Refresh list
      setActiveTab('library');
    } catch (err) {
      alert('خطا در آپلود فایل');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-4xl h-[80vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="font-bold text-lg text-gray-800">مدیریت رسانه</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-4">
          <button 
            onClick={() => setActiveTab('library')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'library' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            کتابخانه فایل‌ها
          </button>
          <button 
            onClick={() => setActiveTab('upload')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'upload' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            آپلود جدید
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {activeTab === 'upload' ? (
            <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl bg-white p-12">
               <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                 <Upload size={32} />
               </div>
               <h4 className="text-lg font-bold text-gray-800 mb-2">فایل خود را اینجا رها کنید</h4>
               <p className="text-gray-500 text-sm mb-6">یا برای انتخاب کلیک کنید</p>
               
               <input 
                 type="file" 
                 id="media-upload" 
                 className="hidden" 
                 onChange={handleFileUpload}
                 accept={allowedTypes.map(t => `${t}/*`).join(',')}
               />
               <label 
                 htmlFor="media-upload"
                 className={`px-8 py-3 bg-blue-600 text-white rounded-lg font-medium cursor-pointer hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 flex items-center gap-2 ${uploading ? 'opacity-70 pointer-events-none' : ''}`}
               >
                 {uploading ? <Loader2 className="animate-spin" /> : <Upload size={18} />}
                 {uploading ? 'در حال آپلود...' : 'انتخاب فایل'}
               </label>
            </div>
          ) : (
            <>
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="animate-spin text-gray-400" size={32} />
                </div>
              ) : files.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <ImageIcon size={48} className="mb-4 text-gray-300" />
                  <p>هیچ فایلی یافت نشد.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {files.map(file => (
                    <div 
                      key={file.id} 
                      onClick={() => onSelect(file.url)}
                      className="group relative aspect-square bg-white rounded-lg border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                    >
                      {file.type === 'image' ? (
                        <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 bg-gray-50">
                           {file.type === 'video' ? <Film size={32} /> : <Music size={32} />}
                           <span className="text-xs mt-2 px-2 text-center truncate w-full">{file.name}</span>
                        </div>
                      )}
                      
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                         <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold transform scale-90 group-hover:scale-100 transition-transform">
                           انتخاب
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MediaLibrary;