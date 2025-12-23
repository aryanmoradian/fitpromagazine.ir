
import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Dumbbell, ShoppingBag, Zap, BookOpen, ExternalLink, Globe, X } from 'lucide-react';

const sites = [
  { 
    id: 'main', 
    name: 'فیت پرو', 
    desc: 'باشگاه و برنامه تمرینی', 
    url: 'https://fit-pro.ir', 
    icon: <Dumbbell size={18} />,
    color: 'bg-blue-100 text-blue-600'
  },
  { 
    id: 'shop1', 
    name: 'مکمل فیت پرو', 
    desc: 'تخصصی‌ترین مکمل‌ها', 
    url: 'https://mokamelfitpro.ir', 
    icon: <ShoppingBag size={18} />,
    color: 'bg-green-100 text-green-600'
  },
  { 
    id: 'shop2', 
    name: 'مکمل پرو', 
    desc: 'فروشگاه جامع ورزشی', 
    url: 'https://mokamelpro.ir', 
    icon: <Zap size={18} />,
    color: 'bg-yellow-100 text-yellow-600'
  },
  { 
    id: 'mag', 
    name: 'مجله فیت پرو', 
    desc: 'دانش و سبک زندگی', 
    url: '#', 
    icon: <BookOpen size={18} />,
    color: 'bg-purple-100 text-purple-600',
    current: true
  },
];

const FitProFamilyMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative font-sans" ref={menuRef}>
      {/* Trigger Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition-all duration-200 border
          ${isOpen 
            ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-white/10 dark:border-white/20 dark:text-white' 
            : 'bg-transparent border-transparent text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5'
          }`}
      >
        <Globe size={16} className={isOpen ? 'text-blue-600 dark:text-blue-400' : ''} />
        <span className="hidden sm:inline">خانواده فیت پرو</span>
        <span className="sm:hidden">فیت پرو</span>
        <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Backdrop for Mobile */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200" />
      )}

      {/* Menu Content */}
      {isOpen && (
        <div className={`
          z-50 bg-white dark:bg-[#1E1E1E] shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden
          /* Mobile: Bottom Sheet */
          fixed bottom-0 left-0 right-0 rounded-t-3xl p-4 pb-8 animate-in slide-in-from-bottom-10 duration-300
          /* Desktop: Dropdown */
          md:absolute md:top-full md:mt-2 md:left-0 md:bottom-auto md:w-80 md:rounded-2xl md:p-3 md:animate-in md:fade-in md:zoom-in-95
        `}>
          
          {/* Mobile Handle / Header */}
          <div className="md:hidden flex items-center justify-between mb-6 px-2">
            <span className="font-black text-gray-800 dark:text-white text-lg">خانواده فیت پرو</span>
            <button onClick={() => setIsOpen(false)} className="p-2 bg-gray-100 dark:bg-white/10 rounded-full">
              <X size={20} className="text-gray-600 dark:text-gray-300" />
            </button>
          </div>

          <div className="space-y-1">
            {sites.map((site) => (
              <a 
                key={site.id}
                href={site.url}
                className={`
                  flex items-center gap-4 p-3 rounded-xl transition-all duration-200 group
                  ${site.current 
                    ? 'bg-blue-50 border border-blue-100 dark:bg-blue-900/20 dark:border-blue-900/50 cursor-default' 
                    : 'hover:bg-gray-50 dark:hover:bg-white/5 border border-transparent'
                  }
                `}
                onClick={(e) => {
                  if (site.current) e.preventDefault();
                  setIsOpen(false);
                }}
              >
                {/* Icon Box */}
                <div className={`
                  w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors
                  ${site.current ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none' : 'bg-gray-100 text-gray-500 group-hover:bg-white group-hover:text-blue-600 group-hover:shadow-md dark:bg-white/10 dark:text-gray-400 dark:group-hover:text-white'}
                `}>
                  {site.icon}
                </div>

                {/* Text Info */}
                <div className="flex-1">
                  <div className={`font-bold text-sm mb-0.5 flex items-center gap-2 ${site.current ? 'text-blue-700 dark:text-blue-300' : 'text-gray-800 dark:text-gray-200'}`}>
                    {site.name}
                    {site.current && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full dark:bg-blue-900 dark:text-blue-200">اینجا</span>}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    {site.desc}
                  </div>
                </div>

                {/* External Link Indicator */}
                {!site.current && (
                  <ExternalLink size={14} className="text-gray-300 group-hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                )}
              </a>
            ))}
          </div>
          
          <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700 text-center md:hidden">
             <div className="text-[10px] text-gray-400">یکپارچه با اکوسیستم فیت پرو</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FitProFamilyMenu;
