import React, { useEffect, useState } from 'react';
import { History, RotateCcw, Clock, Check, Loader2, X } from 'lucide-react';
import { ArticleVersion, ArticleStatus } from '../types';
import { getArticleHistory, restoreVersion } from '../services/storage';

interface HistoryPanelProps {
  articleId: string;
  onRestore: (restoredArticle: any) => void;
  onClose: () => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ articleId, onRestore, onClose }) => {
  const [versions, setVersions] = useState<ArticleVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, [articleId]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await getArticleHistory(articleId);
      setVersions(data);
    } catch (error) {
      console.error("Failed to load history", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (version: ArticleVersion) => {
    if (!confirm(`آیا از بازگردانی نسخه ${version.versionNumber} اطمینان دارید؟\nتغییرات ذخیره‌نشده فعلی ممکن است از دست بروند.`)) {
      return;
    }

    setRestoringId(version.id);
    try {
      const result = await restoreVersion(articleId, version.id);
      if (result.success && result.article) {
        onRestore(result.article);
        onClose(); // Close panel on success
      } else {
        alert('خطا در بازگردانی نسخه');
      }
    } catch (error) {
      console.error("Restore failed", error);
      alert('خطا در ارتباط با سرور');
    } finally {
      setRestoringId(null);
    }
  };

  const getStatusBadge = (status: ArticleStatus) => {
    const styles = {
      [ArticleStatus.PUBLISHED]: 'bg-green-100 text-green-700',
      [ArticleStatus.SCHEDULED]: 'bg-purple-100 text-purple-700',
      [ArticleStatus.DRAFT]: 'bg-gray-100 text-gray-700',
      [ArticleStatus.ARCHIVED]: 'bg-red-50 text-red-700',
    };
    return styles[status] || styles['draft'];
  };

  return (
    <div className="h-full bg-white border-l border-gray-200 shadow-xl flex flex-col w-80 z-20 absolute top-0 left-0 bottom-0 md:relative">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
        <h2 className="font-bold text-gray-800 flex items-center gap-2">
          <History size={18} />
          تاریخچه تغییرات
        </h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-800">
          <X size={18} />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex justify-center items-center h-40 text-gray-400">
             <Loader2 className="animate-spin" />
          </div>
        ) : versions.length === 0 ? (
          <div className="text-center text-gray-400 py-10">
            <Clock size={32} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">هنوز تاریخچه‌ای ثبت نشده است.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {versions.map((version, index) => (
              <div key={version.id} className="relative pl-6 border-l-2 border-gray-200 pb-2 group">
                {/* Dot */}
                <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white ${index === 0 ? 'bg-blue-500 ring-2 ring-blue-100' : 'bg-gray-300'}`} />
                
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-800 text-sm">نسخه {version.versionNumber}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${getStatusBadge(version.status)}`}>
                      {version.status}
                    </span>
                  </div>
                  
                  <div className="text-xs text-gray-500 dir-ltr text-right mb-1">
                    {new Date(version.createdAt).toLocaleString('fa-IR')}
                  </div>
                  
                  {version.title && (
                    <div className="text-xs text-gray-600 truncate font-medium">
                      {version.title}
                    </div>
                  )}

                  <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button 
                       onClick={() => handleRestore(version)}
                       disabled={!!restoringId}
                       className="text-xs flex items-center gap-1 bg-white border border-gray-200 px-3 py-1 rounded-md text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-colors shadow-sm w-full justify-center disabled:opacity-50"
                     >
                       {restoringId === version.id ? (
                         <Loader2 size={12} className="animate-spin" />
                       ) : (
                         <RotateCcw size={12} />
                       )}
                       {restoringId === version.id ? 'بازگردانی...' : 'بازگردانی به این نسخه'}
                     </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="p-3 bg-gray-50 border-t border-gray-100 text-[10px] text-gray-400 text-center">
         هر بار ذخیره یک نسخه جدید ایجاد می‌کند.
      </div>
    </div>
  );
};

export default HistoryPanel;