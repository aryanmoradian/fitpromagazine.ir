import React, { useEffect, useState } from 'react';
import { fetchAdminArticles, deleteArticle, logout, generateSitemapXML } from '../services/storage';
import { Article, ArticleStatus } from '../types';
import { Plus, Edit3, Trash2, LogOut, ExternalLink, Search, Loader2, Eye, Download, FileJson } from 'lucide-react';

interface DashboardProps {
  onNavigate: (view: string, id?: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadArticles = async () => {
    setLoading(true);
    const data = await fetchAdminArticles();
    setArticles(data);
    setLoading(false);
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('آیا از حذف این مقاله اطمینان دارید؟')) {
      await deleteArticle(id);
      loadArticles();
    }
  };

  const handleLogout = async () => {
    await logout();
    onNavigate('login');
  };

  const handleDownloadSitemap = async () => {
    const xml = await generateSitemapXML();
    const blob = new Blob([xml], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredArticles = articles.filter(a => a.title.includes(search));

  const getStatusBadge = (status: ArticleStatus) => {
    switch (status) {
      case ArticleStatus.PUBLISHED:
        return <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-700 font-bold">منتشر شده</span>;
      case ArticleStatus.SCHEDULED:
        return <span className="px-2 py-1 rounded text-xs bg-purple-100 text-purple-700 font-bold">زمان‌بندی شده</span>;
      case ArticleStatus.ARCHIVED:
        return <span className="px-2 py-1 rounded text-xs bg-red-50 text-red-600 font-bold">آرشیو شده</span>;
      default:
        return <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-600 font-bold">پیش‌نویس</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 bg-white p-6 rounded-xl shadow-sm gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-800">پنل مدیریت فیت پرو</h1>
            <p className="text-gray-500 text-sm mt-1">مدیریت مقالات، کاربران و انتشار محتوا</p>
          </div>
          <div className="flex flex-wrap gap-3">
             <button onClick={handleDownloadSitemap} className="flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-700 border border-orange-100 rounded-lg hover:bg-orange-100 transition text-sm font-medium">
               <FileJson size={16} /> Sitemap.xml
             </button>
             <button onClick={() => onNavigate('home')} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition text-sm">
               <ExternalLink size={16} /> مشاهده سایت
             </button>
             <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm">
               <LogOut size={16} /> خروج
             </button>
             <button onClick={() => onNavigate('editor')} className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200 text-sm font-bold">
               <Plus size={18} /> نوشتن مقاله جدید
             </button>
          </div>
        </div>

        {/* Search & List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden min-h-[400px]">
          <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <Search className="text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="جستجو در مقالات..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 border-none focus:ring-0 p-2"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64 text-gray-400">
              <Loader2 className="animate-spin w-8 h-8" />
            </div>
          ) : (
            <table className="w-full text-right">
              <thead className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-4">عنوان</th>
                  <th className="p-4">وضعیت</th>
                  <th className="p-4 text-center">بازدید</th>
                  <th className="p-4">تاریخ انتشار / زمان‌بندی</th>
                  <th className="p-4 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredArticles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">
                      هیچ مقاله‌ای یافت نشد.
                    </td>
                  </tr>
                ) : (
                  filteredArticles.map(article => (
                    <tr key={article.id} className="hover:bg-gray-50 transition">
                      <td className="p-4 font-medium text-gray-800">{article.title || '(بدون عنوان)'}</td>
                      <td className="p-4">
                        {getStatusBadge(article.status)}
                      </td>
                      <td className="p-4 text-center text-gray-500">
                        <div className="flex items-center justify-center gap-1 bg-gray-100 px-2 py-1 rounded-full text-xs font-bold w-fit mx-auto">
                           <Eye size={12}/> {article.views || 0}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-500" dir="ltr">{article.publishDate.replace('T', ' ')}</td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => onNavigate('editor', article.id)} className="p-2 text-blue-600 hover:bg-blue-50 rounded" title="ویرایش">
                            <Edit3 size={18} />
                          </button>
                          <button onClick={() => handleDelete(article.id)} className="p-2 text-red-600 hover:bg-red-50 rounded" title="حذف">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;