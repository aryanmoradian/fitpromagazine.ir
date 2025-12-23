
import React, { useEffect, useState } from 'react';
import { fetchPublicHomeArticles, fetchPublicArticleBySlug } from '../services/storage';
import { Article, Block, BlockType } from '../types';
import ArticleRenderer from './ArticleRenderer';
import { ArrowRight, Calendar, Clock, Zap, TrendingUp, ChevronDown, Moon, Sun, Dumbbell, Share2 } from 'lucide-react';
import { FadeIn, SkeletonCard, ReadingProgress, formatRelativeTime, LivePulse } from './UIHelpers';
import FitProFamilyMenu from './FitProFamilyMenu';

interface PublicSiteProps {
  onNavigateAdmin: () => void;
}

// --- SEO Helper Logic ---
const getFirstParagraph = (blocks: Block[]): string => {
  const p = blocks.find(b => b.type === BlockType.PARAGRAPH);
  return p ? p.data.text.substring(0, 160) + '...' : '';
};

// Generates JSON-LD schema for articles
const generateSchema = (article: Article) => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.metaTitle || article.title,
    "image": article.featuredImage ? [article.featuredImage] : [],
    "datePublished": article.publishDate,
    "dateModified": article.updatedAt,
    "author": [{
        "@type": "Organization",
        "name": "Fit Pro Magazine Team",
        "url": "https://fitpromag.com"
    }],
    "description": article.metaDescription || article.excerpt
  };
  return JSON.stringify(schema);
};

const SEOManager: React.FC<{ article: Article | null }> = ({ article }) => {
  useEffect(() => {
    const siteName = "مجله فیت پرو";
    const title = article ? (article.metaTitle || article.title) : `${siteName} | مرجع فیتنس و سلامتی`;
    const description = article 
      ? (article.metaDescription || article.excerpt || getFirstParagraph(article.content)) 
      : "جدیدترین مقالات و اخبار فیتنس، تغذیه و سلامتی را در مجله فیت پرو دنبال کنید.";
    
    document.title = title;

    // Handle Meta Robots
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', article?.metaRobots || 'index, follow');

    // Handle Schema.org JSON-LD
    let scriptTag = document.getElementById('json-ld-schema') as HTMLScriptElement;
    if (article) {
        if (!scriptTag) {
            scriptTag = document.createElement('script');
            scriptTag.id = 'json-ld-schema';
            scriptTag.type = 'application/ld+json';
            document.head.appendChild(scriptTag);
        }
        scriptTag.innerHTML = generateSchema(article);
    } else if (scriptTag) {
        scriptTag.remove();
    }

  }, [article]);
  return null;
};

// --- Main Component ---

const PublicSite: React.FC<PublicSiteProps> = ({ onNavigateAdmin }) => {
  const [view, setView] = useState<'home' | 'article'>('home');
  const [articles, setArticles] = useState<Article[]>([]);
  const [currentArticle, setCurrentArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Persistent Dark Mode Logic
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  // Auto-Refresh Logic (Live Feel)
  useEffect(() => {
    const fetchData = async () => {
      const data = await fetchPublicHomeArticles();
      setArticles(data);
      setLoading(false);
    };
    fetchData();
    const interval = setInterval(() => { if (view === 'home') fetchData(); }, 60000);
    return () => clearInterval(interval);
  }, [view]);

  const openArticle = async (slug: string) => {
    setLoading(true);
    const article = await fetchPublicArticleBySlug(slug);
    if (article) {
      setCurrentArticle(article);
      setView('article');
      window.scrollTo(0, 0);
    }
    setLoading(false);
  };

  const goHome = async () => {
    setView('home');
    setCurrentArticle(null);
    setLoading(true);
    const data = await fetchPublicHomeArticles();
    setArticles(data);
    setLoading(false);
  };

  const handleShare = async () => {
    if (!currentArticle) return;
    const shareData = {
        title: currentArticle.title,
        text: currentArticle.excerpt,
        url: window.location.href,
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
        } catch (err) {
            console.log('Share canceled or failed', err);
        }
    } else {
        try {
            await navigator.clipboard.writeText(window.location.href);
            alert('لینک مقاله در کلیپ‌بورد کپی شد!');
        } catch (err) {
            console.error('Failed to copy link', err);
        }
    }
  };

  const activeArticleForSEO = view === 'article' ? currentArticle : null;

  // --- Layout Logic ---
  const heroArticle = articles.length > 0 ? articles[0] : null;
  const feedArticles = articles.length > 1 ? articles.slice(1) : [];

  return (
    <>
      <SEOManager article={activeArticleForSEO} />

      {/* --- View: Article Reader --- */}
      {view === 'article' && currentArticle ? (
        <div className="min-h-screen bg-white dark:bg-dark-bg font-sans text-gray-800 dark:text-dark-primary transition-colors duration-300">
          <ReadingProgress />
          
          <nav className="bg-white/95 dark:bg-dark-bg/95 backdrop-blur-md border-b border-gray-100 dark:border-dark-border sticky top-0 z-50 transition-all">
             <div className="max-w-4xl mx-auto px-4 h-14 md:h-16 flex items-center justify-between gap-4">
                <button onClick={goHome} className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition font-medium active:opacity-60 shrink-0">
                  <ArrowRight size={20} /> <span className="hidden sm:inline">بازگشت</span>
                </button>
                
                {/* FitPro Family Menu for Reader View */}
                <div className="hidden md:block">
                  <FitProFamilyMenu />
                </div>

                <div className="font-bold text-sm truncate flex-1 px-2 text-center text-gray-800 dark:text-dark-primary opacity-90 md:hidden">{currentArticle.title}</div>
                
                <div className="flex items-center gap-1 shrink-0">
                    <button onClick={handleShare} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 dark:text-gray-300 active:scale-95 transition-transform" title="اشتراک‌گذاری">
                       <Share2 size={20} />
                    </button>
                    <button onClick={toggleDarkMode} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 dark:text-gray-300 active:scale-95 transition-transform">
                       {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>
             </div>
          </nav>

          <main className="max-w-3xl mx-auto px-0 md:px-6 py-0 md:py-12">
            <FadeIn>
              {currentArticle.featuredImage && (
                 <div className="relative md:rounded-3xl overflow-hidden shadow-sm md:shadow-2xl mb-8 md:mb-10 group">
                    <img 
                      src={currentArticle.featuredImage} 
                      alt={currentArticle.title} 
                      className="w-full h-auto object-cover max-h-[400px] md:max-h-[500px]" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-100 md:opacity-50"></div>
                 </div>
              )}
            </FadeIn>
            
            <div className="px-4 md:px-0">
              <FadeIn delay={100}>
                 <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-dark-primary mb-6 leading-tight tracking-tight">
                   {currentArticle.title}
                 </h1>
              </FadeIn>
              
              <FadeIn delay={200}>
                <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-gray-500 dark:text-dark-secondary mb-8 pb-6 border-b border-gray-100 dark:border-dark-border font-medium">
                   <div className="flex items-center gap-2">
                     <img src={`https://ui-avatars.com/api/?name=Fit+Pro&background=random`} alt="Avatar" className="w-8 h-8 rounded-full" />
                     <span className="text-gray-700 dark:text-gray-300 font-bold">تیم فیت پرو</span>
                   </div>
                   <span className="w-1 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></span>
                   <span className="flex items-center gap-1.5 text-blue-600 dark:text-dark-accent bg-blue-50 dark:bg-white/10 px-3 py-1 rounded-full">
                     <Clock size={14}/> {formatRelativeTime(currentArticle.publishDate)}
                   </span>
                </div>
              </FadeIn>

              <div className="article-content">
                 <ArticleRenderer blocks={currentArticle.content} />
              </div>
            </div>
          </main>

          <footer className="bg-gray-900 dark:bg-black py-16 text-center text-gray-400 mt-16 px-4">
             <div className="max-w-md mx-auto">
                <h4 className="font-bold text-white text-lg mb-4 flex items-center justify-center gap-2">
                    <Dumbbell size={20} /> مجله فیت پرو
                </h4>
                <div className="text-xs opacity-50">© تمامی حقوق برای فیت پرو محفوظ است.</div>
             </div>
          </footer>
        </div>
      ) : (
        // --- View: Home Page (Mobile First) ---
        <div className="min-h-screen bg-gray-50 dark:bg-dark-bg font-sans pb-20 transition-colors duration-300">
          
          {/* Top Bar */}
          <nav className="bg-white/95 dark:bg-dark-bg/95 backdrop-blur-xl border-b border-gray-200/50 dark:border-dark-border sticky top-0 z-50 transition-all duration-200">
            <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="w-9 h-9 bg-blue-600 dark:bg-dark-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200 dark:shadow-none shrink-0">
                    <Dumbbell fill="white" size={18} />
                 </div>
                 <div className="font-black text-xl text-gray-900 dark:text-white tracking-tight hidden sm:block">مجله فیت پرو</div>
                 
                 {/* FitPro Family Menu (Integrated next to Logo) */}
                 <div className="mr-2">
                    <FitProFamilyMenu />
                 </div>
              </div>
              
              <div className="flex items-center gap-2 sm:gap-3">
                 <div className="hidden md:flex">
                    <LivePulse label="لایو" />
                 </div>
                 <button onClick={toggleDarkMode} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 dark:text-gray-300 transition-colors active:scale-95">
                   {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                 </button>
                 <button onClick={onNavigateAdmin} className="text-xs font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-white/10 active:bg-gray-200 dark:active:bg-white/20 px-3 py-2 rounded-lg transition-colors whitespace-nowrap">
                    پنل ادمین
                 </button>
              </div>
            </div>
          </nav>

          <main className="max-w-7xl mx-auto">
            
            {/* 1. HERO SECTION (Mobile Optimized: 60vh) */}
            <section className="mb-8 md:mb-16">
              {loading ? (
                <div className="px-4 mt-4">
                  <SkeletonCard type="hero" />
                </div>
              ) : heroArticle ? (
                <FadeIn>
                  <div 
                    onClick={() => openArticle(heroArticle.slug)}
                    className="relative w-full h-[60vh] md:h-[70vh] min-h-[400px] overflow-hidden cursor-pointer md:rounded-b-3xl shadow-sm dark:shadow-glow transition-shadow duration-300"
                  >
                    <img 
                      src={heroArticle.featuredImage || 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop'} 
                      alt={heroArticle.title} 
                      className="absolute inset-0 w-full h-full object-cover" 
                    />
                    {/* Gradient Overlay for Text Readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90" />
                    
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-16 flex flex-col items-start justify-end h-full text-white">
                       <LivePulse label="ویژه فیت پرو" />
                       <h2 className="text-2xl md:text-5xl font-black mt-3 mb-4 leading-tight max-w-4xl drop-shadow-md">
                         {heroArticle.title}
                       </h2>
                       <p className="text-sm md:text-xl text-gray-200 max-w-xl mb-6 line-clamp-2 leading-relaxed opacity-90 hidden md:block">
                         {heroArticle.excerpt}
                       </p>
                       <div className="flex items-center gap-4 text-xs font-medium">
                          <span className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                            {formatRelativeTime(heroArticle.publishDate)}
                          </span>
                       </div>
                    </div>
                  </div>
                </FadeIn>
              ) : (
                <div className="h-48 flex items-center justify-center text-gray-400 dark:text-gray-600">محتوایی نیست</div>
              )}
            </section>

            <div className="px-4 md:px-6">
              {/* 2. FEED HEADER */}
              <div className="flex items-center justify-between mb-6 border-b border-gray-200 dark:border-dark-border pb-2">
                 <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                   <TrendingUp className="text-blue-600 dark:text-dark-accent" size={20} /> تازه‌های ورزش و سلامت
                 </h3>
                 <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">بروزرسانی لحظه‌ای</span>
              </div>

              {/* 3. VERTICAL FEED (Mobile: Stack, Desktop: Grid) */}
              {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1,2,3].map(i => <SkeletonCard key={i} />)}
                  </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 md:gap-y-12 pb-12">
                   {feedArticles.map((article, index) => (
                     <FadeIn key={article.id} delay={index * 50}>
                        <div 
                           onClick={() => openArticle(article.slug)} 
                           className="group flex flex-col cursor-pointer active:scale-[0.98] active:opacity-90 transition-all duration-200"
                        >
                           {/* Mobile Card Layout: Large Image -> Content */}
                           <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-4 bg-gray-200 dark:bg-dark-card shadow-sm dark:shadow-glow border border-gray-100 dark:border-dark-border">
                              <img 
                                src={article.featuredImage || `https://source.unsplash.com/random/800x600?fitness,gym&sig=${index}`} 
                                className="w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-700 ease-out" 
                                alt={article.title}
                                loading="lazy"
                              />
                              <div className="absolute bottom-3 right-3 bg-white/95 dark:bg-dark-card/95 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold shadow-sm text-gray-800 dark:text-white">
                                 {formatRelativeTime(article.publishDate)}
                              </div>
                           </div>
                           
                           <div className="flex flex-col gap-2 px-1">
                              <h4 className="text-lg md:text-xl font-bold text-gray-900 dark:text-dark-primary leading-tight md:group-hover:text-blue-600 dark:md:group-hover:text-dark-accent transition-colors">
                                {article.title}
                              </h4>
                              <p className="text-gray-500 dark:text-dark-secondary text-sm leading-relaxed line-clamp-2">
                                {article.excerpt}
                              </p>
                           </div>
                        </div>
                     </FadeIn>
                   ))}
                   
                   {feedArticles.length === 0 && (
                      <div className="col-span-full text-center text-gray-400 dark:text-gray-600 py-10">
                        مطلب دیگری وجود ندارد.
                      </div>
                   )}
                </div>
              )}

              {/* Load More Trigger (Visual) */}
              {!loading && feedArticles.length > 0 && (
                 <div className="flex justify-center mb-12">
                    <button className="flex items-center gap-2 text-sm font-bold text-gray-500 dark:text-gray-400 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border px-6 py-3 rounded-full hover:bg-gray-50 dark:hover:bg-white/5 active:scale-95 transition-all shadow-sm">
                       <ChevronDown size={16} /> مشاهده بیشتر
                    </button>
                 </div>
              )}

            </div>
          </main>
        </div>
      )}
    </>
  );
};

export default PublicSite;
