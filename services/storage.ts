import { Article, ArticleStatus, ArticleVersion, MediaFile } from "../types";

const STORAGE_KEY = 'cms_articles';
const VERSION_KEY = 'cms_article_versions';
const SESSION_KEY = 'admin_session'; // Simulating the cookie name
const MEDIA_KEY = 'cms_media';
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 Hours in milliseconds

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- Auth Simulation Data & Logic ---

// 1. Database Simulation: admin_users table
// NOTE: In production, this data comes from a real database.
const MOCK_ADMIN_DB = [
  { 
    id: 1, 
    email: 'admin@fitpromag.com', 
    // This represents a bcrypt hash of the secure password.
    // In a real DB, it would look like: $2b$12$eI7...
    password_hash: '$2b$12$SimulatedSecureHashForFitPro2024',
    // Hashed version of 'SGJJ@WW83U#'
    security_code_hash: '$2b$12$SimulatedHashForSecurityCodeSGJJ' 
  }
];

// Helper to simulate bcrypt.compareSync for Password
const verifyPassword = (inputPassword: string, storedHash: string): boolean => {
  if (storedHash === '$2b$12$SimulatedSecureHashForFitPro2024') {
    return inputPassword === 'YourSecurePassword123!';
  }
  return false;
};

// Helper to simulate bcrypt.compareSync for Security Code
const verifySecurityCodeHash = (inputCode: string, storedHash: string): boolean => {
  if (storedHash === '$2b$12$SimulatedHashForSecurityCodeSGJJ') {
    return inputCode === 'SGJJ@WW83U#';
  }
  return false;
};

// --- Auth API Endpoints ---

// STEP 1: POST /admin/login (Check Credentials Only)
export const login = async (email: string, pass: string): Promise<{ success: boolean; requireSecurityCode?: boolean; error?: string }> => {
  await delay(800); // Simulate network latency
  
  // 1. Find user by email
  const user = MOCK_ADMIN_DB.find(u => u.email === email);
  
  if (!user) {
    // Return generic error for security
    return { success: false, error: 'ایمیل یا رمز عبور اشتباه است.' };
  }

  // 2. Verify Password (Hash check)
  const isValid = verifyPassword(pass, user.password_hash);
  
  if (!isValid) {
    return { success: false, error: 'ایمیل یا رمز عبور اشتباه است.' };
  }

  // 3. SUCCESS STEP 1: Do NOT create session yet. Ask for Security Code.
  return { success: true, requireSecurityCode: true };
};

// STEP 2: POST /admin/verify-code (Check Security Code & Create Session)
export const verifyAdminSecurityCode = async (email: string, code: string): Promise<{ success: boolean; token?: string; error?: string }> => {
  await delay(800);

  const user = MOCK_ADMIN_DB.find(u => u.email === email);
  if (!user) return { success: false, error: 'Invalid Request' };

  // 1. Verify Security Code
  const isValid = verifySecurityCodeHash(code, user.security_code_hash);

  if (!isValid) {
     return { success: false, error: 'کد امنیتی اشتباه است.' };
  }

  // 2. Create Session (Only after Step 2 is successful)
  const sessionData = {
    adminId: user.id,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_DURATION
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
  
  return { success: true, token: 'session_active' };
};

// POST /admin/logout
export const logout = async (): Promise<void> => {
  await delay(200);
  // Destroy session / Clear cookie
  localStorage.removeItem(SESSION_KEY);
};

// GET /admin/session (Middleware Simulation)
export const checkSession = (): boolean => {
  const sessionStr = localStorage.getItem(SESSION_KEY);
  
  if (!sessionStr) return false;

  try {
    const session = JSON.parse(sessionStr);
    
    // Check Expiration
    if (Date.now() > session.expiresAt) {
      // Session expired
      localStorage.removeItem(SESSION_KEY);
      return false;
    }
    
    return true;
  } catch (e) {
    return false;
  }
};

// --- Article API Simulation (Database Layer) ---

const getDbArticles = (): Article[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveDbArticles = (articles: Article[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
};

const getDbVersions = (): ArticleVersion[] => {
  const data = localStorage.getItem(VERSION_KEY);
  return data ? JSON.parse(data) : [];
};

const saveDbVersions = (versions: ArticleVersion[]) => {
  localStorage.setItem(VERSION_KEY, JSON.stringify(versions));
};

// --- VERSION CONTROL LOGIC ---

// Create a new version snapshot
const createVersion = (article: Article) => {
  const versions = getDbVersions();
  
  // Calculate next version number
  const articleVersions = versions.filter(v => v.articleId === article.id);
  const nextVersionNumber = articleVersions.length > 0 
    ? Math.max(...articleVersions.map(v => v.versionNumber)) + 1 
    : 1;

  const newVersion: ArticleVersion = {
    id: crypto.randomUUID(),
    articleId: article.id,
    versionNumber: nextVersionNumber,
    title: article.title,
    content: article.content, // Stores blocks JSON
    status: article.status,
    excerpt: article.excerpt,
    createdAt: new Date().toISOString()
  };

  versions.push(newVersion);
  saveDbVersions(versions);
};

// GET /admin/articles/{id}/versions
export const getArticleHistory = async (articleId: string): Promise<ArticleVersion[]> => {
  if (!checkSession()) throw new Error("Unauthorized");
  await delay(300);
  return getDbVersions()
    .filter(v => v.articleId === articleId)
    .sort((a, b) => b.versionNumber - a.versionNumber); // Newest first
};

// POST /admin/articles/{id}/restore/{versionId}
export const restoreVersion = async (articleId: string, versionId: string): Promise<{ success: boolean; article?: Article; error?: string }> => {
  if (!checkSession()) return { success: false, error: "Unauthorized" };
  await delay(600);

  const articles = getDbArticles();
  const versions = getDbVersions();
  
  const articleIndex = articles.findIndex(a => a.id === articleId);
  const versionToRestore = versions.find(v => v.id === versionId);

  if (articleIndex === -1 || !versionToRestore) {
    return { success: false, error: "Article or Version not found" };
  }

  // 1. SAFETY: Create a version of the CURRENT state before restoring
  createVersion(articles[articleIndex]);

  // 2. RESTORE: Overwrite current article with version data
  const restoredArticle: Article = {
    ...articles[articleIndex],
    title: versionToRestore.title,
    content: versionToRestore.content,
    excerpt: versionToRestore.excerpt,
    status: versionToRestore.status, // Optionally restore status, or keep current. Usually restore.
    updatedAt: new Date().toISOString()
  };

  articles[articleIndex] = restoredArticle;
  saveDbArticles(articles);

  return { success: true, article: restoredArticle };
};


// --- CRON JOB SIMULATION ---
// This function simulates a server-side cron job running every minute
// It checks for SCHEDULED articles that have passed their publishDate
const runScheduler = () => {
  const articles = getDbArticles();
  const now = new Date();
  let hasChanges = false;

  articles.forEach(article => {
    if (article.status === ArticleStatus.SCHEDULED && article.publishDate) {
      const publishDate = new Date(article.publishDate);
      if (publishDate <= now) {
        // Time to publish!
        article.status = ArticleStatus.PUBLISHED;
        hasChanges = true;
        console.log(`[Scheduler] Auto-published article: ${article.title}`);
        
        // Create a version on auto-publish for record keeping
        createVersion(article);
      }
    }
  });

  if (hasChanges) {
    saveDbArticles(articles);
  }
};

// --- Admin Routes (Protected) ---

// GET /admin/articles
export const fetchAdminArticles = async (): Promise<Article[]> => {
  if (!checkSession()) throw new Error("Unauthorized"); // Middleware check
  
  await delay(500);
  // Admin sees all statuses (Draft, Scheduled, Published, Archived)
  return getDbArticles().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

// GET /admin/articles/{id}
export const fetchAdminArticleById = async (id: string): Promise<Article | undefined> => {
  if (!checkSession()) throw new Error("Unauthorized"); // Middleware check

  await delay(300);
  return getDbArticles().find(a => a.id === id);
};

// POST /admin/articles
export const createArticle = async (article: Article): Promise<{ success: boolean; error?: string; data?: Article }> => {
  if (!checkSession()) return { success: false, error: "Unauthorized" }; // Middleware check

  await delay(800);
  const articles = getDbArticles();

  // Validation: Title and Slug required
  if (!article.title || !article.slug) {
    return { success: false, error: 'عنوان و اسلاگ الزامی هستند.' };
  }

  // Validation: Unique Slug
  if (articles.some(a => a.slug === article.slug)) {
    return { success: false, error: 'این اسلاگ قبلاً استفاده شده است. لطفاً اسلاگ دیگری انتخاب کنید.' };
  }

  const now = new Date().toISOString();
  const newArticle = {
    ...article,
    views: 0, // Initialize views
    createdAt: now,
    updatedAt: now
  };

  articles.push(newArticle);
  saveDbArticles(articles);
  
  // Initial Version
  createVersion(newArticle);
  
  return { success: true, data: newArticle };
};

// PUT /admin/articles/{id}
export const updateArticle = async (id: string, updates: Article): Promise<{ success: boolean; error?: string; data?: Article }> => {
  if (!checkSession()) return { success: false, error: "Unauthorized" }; // Middleware check

  await delay(800);
  const articles = getDbArticles();
  const index = articles.findIndex(a => a.id === id);

  if (index === -1) {
    return { success: false, error: 'مقاله یافت نشد.' };
  }

  // Validation: Unique Slug (exclude self)
  if (updates.slug && articles.some(a => a.slug === updates.slug && a.id !== id)) {
    return { success: false, error: 'این اسلاگ قبلاً استفاده شده است.' };
  }

  const now = new Date().toISOString();
  const updatedArticle = {
    ...updates,
    views: articles[index].views || 0, // Preserve views
    createdAt: articles[index].createdAt, // Preserve creation date
    updatedAt: now
  };

  // Save the new version
  createVersion(updatedArticle);

  articles[index] = updatedArticle;
  saveDbArticles(articles);

  return { success: true, data: updatedArticle };
};

// DELETE /admin/articles/{id}
export const deleteArticle = async (id: string): Promise<void> => {
  if (!checkSession()) return; // Middleware check
  
  await delay(500);
  const articles = getDbArticles().filter(a => a.id !== id);
  saveDbArticles(articles);
  
  // Clean up versions (Cascade delete)
  const versions = getDbVersions().filter(v => v.articleId !== id);
  saveDbVersions(versions);
};

// --- Sitemap Generator ---
export const generateSitemapXML = async (): Promise<string> => {
  const articles = getDbArticles().filter(a => a.status === ArticleStatus.PUBLISHED);
  const baseUrl = 'https://fitpromag.com';
  
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  // Static Home
  xml += '  <url>\n';
  xml += `    <loc>${baseUrl}/</loc>\n`;
  xml += '    <changefreq>daily</changefreq>\n';
  xml += '    <priority>1.0</priority>\n';
  xml += '  </url>\n';

  articles.forEach(article => {
    xml += '  <url>\n';
    xml += `    <loc>${baseUrl}/article/${article.slug}</loc>\n`;
    xml += `    <lastmod>${new Date(article.updatedAt).toISOString().split('T')[0]}</lastmod>\n`;
    xml += '    <changefreq>weekly</changefreq>\n';
    xml += '    <priority>0.8</priority>\n';
    xml += '  </url>\n';
  });

  xml += '</urlset>';
  return xml;
};

// --- Public Routes ---

// GET /articles/home
export const fetchPublicHomeArticles = async (): Promise<Article[]> => {
  // Trigger Scheduler to simulate "Auto Publish" before fetching
  runScheduler();
  
  await delay(600);
  
  // Logic: status = 'published' (Scheduled items are flipped to published by runScheduler)
  // AND show_on_home = true
  return getDbArticles()
    .filter(a => 
      a.status === ArticleStatus.PUBLISHED && 
      a.showOnHomepage === true
    )
    .sort((a, b) => {
       if (b.displayOrder !== a.displayOrder) {
         return b.displayOrder - a.displayOrder;
       }
       return new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime();
    });
};

// GET /articles/{slug}
export const fetchPublicArticleBySlug = async (slug: string): Promise<Article | undefined> => {
  // Trigger Scheduler
  runScheduler();

  await delay(400);
  const articles = getDbArticles();
  const index = articles.findIndex(a => a.slug === slug);
  const article = articles[index];

  // Logic: Strict publishing check for public access
  if (article && article.status === ArticleStatus.PUBLISHED) {
    // INCREMENT VIEWS
    const updated = { ...article, views: (article.views || 0) + 1 };
    articles[index] = updated;
    saveDbArticles(articles);
    return updated;
  }
  
  return undefined;
};

// --- Media API Simulation ---

const getMedia = (): MediaFile[] => {
  const data = localStorage.getItem(MEDIA_KEY);
  return data ? JSON.parse(data) : [];
};

const saveMedia = (media: MediaFile[]) => {
  localStorage.setItem(MEDIA_KEY, JSON.stringify(media));
};

export const fetchMedia = async (type?: 'image' | 'video' | 'audio'): Promise<MediaFile[]> => {
  await delay(300);
  let all = getMedia();
  if (type) {
    all = all.filter(m => m.type === type);
  }
  return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const uploadMedia = async (file: File): Promise<MediaFile> => {
   await delay(800);
   // Convert to Base64 to simulate a stored URL
   const reader = new FileReader();
   return new Promise((resolve, reject) => {
     reader.onload = () => {
       const url = reader.result as string;
       const media: MediaFile = {
         id: crypto.randomUUID(),
         url,
         type: file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'audio',
         name: file.name,
         createdAt: new Date().toISOString()
       };
       const all = getMedia();
       all.push(media);
       saveMedia(all);
       resolve(media);
     };
     reader.onerror = reject;
     reader.readAsDataURL(file);
   });
};