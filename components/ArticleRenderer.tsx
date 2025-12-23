import React from 'react';
import { Block, BlockType } from '../types';
import { Quote as QuoteIcon, AlertTriangle, ExternalLink } from 'lucide-react';
import { FadeIn } from './UIHelpers';

interface ArticleRendererProps {
  blocks: Block[];
}

// Define Wrapper outside to avoid re-creation on render
const BlockWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <FadeIn delay={0} threshold={0.1}>
     {children}
  </FadeIn>
);

const ArticleRenderer: React.FC<ArticleRendererProps> = ({ blocks }) => {
  return (
    // Mobile-First Typography:
    // 1. w-full on mobile, max-w-2xl on desktop
    // 2. leading-[2] (loose) for mobile readability
    // 3. text-[16px] base size
    // 4. dark:prose-invert for Dark Mode support
    <article className="prose prose-lg prose-blue dark:prose-invert w-full md:max-w-2xl mx-auto dir-rtl 
      prose-headings:font-black prose-headings:text-gray-900 dark:prose-headings:text-dark-primary
      prose-p:leading-[2] prose-p:text-gray-700 dark:prose-p:text-dark-secondary prose-p:text-base md:prose-p:text-lg
      prose-img:rounded-2xl prose-img:shadow-md prose-img:w-full prose-img:my-8
      prose-a:no-underline prose-a:text-blue-600 dark:prose-a:text-dark-accent">
      
      {blocks.map((block) => {
        const { data, settings } = block;
        // Simplified alignment for mobile (usually left/right or justify is better than center unless specific)
        const alignClass = settings.align === 'center' ? 'text-center' : 
                           settings.align === 'left' ? 'text-left' : 
                           settings.align === 'justify' ? 'text-justify' : 'text-right';
        
        const key = block.id;

        switch (block.type) {
          case BlockType.HEADING: {
            const level = data.level || 2;
            const Tag = `h${level}` as React.ElementType;
            // Mobile sizes are slightly smaller than desktop to prevent wrapping issues
            const sizes = {
                1: 'text-3xl md:text-4xl font-black mt-10 mb-5',
                2: 'text-2xl md:text-3xl font-extrabold mt-8 mb-4',
                3: 'text-xl md:text-2xl font-bold mt-6 mb-3',
                4: 'text-lg md:text-xl font-bold mt-5 mb-2',
                5: 'text-lg font-bold mt-4 mb-2',
                6: 'text-base font-bold mt-4 mb-2',
            };
            return (
              <BlockWrapper key={key}>
                <Tag className={`${sizes[level as 1|2|3|4|5|6]} ${alignClass} leading-tight tracking-tight`}>
                    {data.text}
                </Tag>
              </BlockWrapper>
            );
          }

          case BlockType.PARAGRAPH:
            return (
              <BlockWrapper key={key}>
                <p className={`mb-6 ${alignClass} whitespace-pre-line`}>
                  {data.text}
                </p>
              </BlockWrapper>
            );

          case BlockType.IMAGE: {
            // Full width on mobile always
            const sizeClass = settings.size === 'small' ? 'md:w-1/3' : settings.size === 'medium' ? 'md:w-2/3' : 'w-full';
            return (
              <BlockWrapper key={key}>
                <figure className={`my-8 mx-auto ${sizeClass}`}>
                  <img 
                    src={data.src} 
                    alt={data.alt || 'تصویر مقاله'} 
                    loading="lazy"
                    className="object-cover"
                  />
                  {data.caption && (
                    <figcaption className="text-center text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-2 font-medium">
                      {data.caption}
                    </figcaption>
                  )}
                </figure>
              </BlockWrapper>
            );
          }

          case BlockType.VIDEO: {
            const isUpload = data.provider === 'upload';
            const ratio = data.ratio === '4:3' ? 'aspect-[4/3]' : 'aspect-[16/9]';
            return (
              <BlockWrapper key={key}>
                <div className={`my-8 w-full rounded-2xl overflow-hidden shadow-lg bg-black ${ratio}`}>
                   {isUpload ? (
                      <video src={data.src} controls className="w-full h-full" preload="metadata" />
                   ) : (
                      <iframe 
                          src={data.src} 
                          className="w-full h-full" 
                          frameBorder="0" 
                          allowFullScreen 
                          title="Video Player"
                      />
                   )}
                </div>
                {data.caption && <div className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2">{data.caption}</div>}
              </BlockWrapper>
            );
          }

          case BlockType.AUDIO:
            return (
              <BlockWrapper key={key}>
                <div className="my-6 bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border p-4 rounded-xl shadow-sm flex flex-col gap-3">
                   {(data.title || data.caption) && (
                       <div className="mb-1">
                           {data.title && <div className="font-bold text-gray-800 dark:text-dark-primary text-sm">{data.title}</div>}
                           {data.caption && <div className="text-xs text-gray-500 dark:text-gray-400">{data.caption}</div>}
                       </div>
                   )}
                   <audio src={data.src} controls className="w-full h-10" preload="metadata" />
                </div>
              </BlockWrapper>
            );

          case BlockType.LIST: {
            const isOrdered = settings.style === 'ordered';
            const ListTag = isOrdered ? 'ol' : 'ul';
            const listStyle = isOrdered ? 'list-decimal' : 'list-disc';
            return (
                <BlockWrapper key={key}>
                  <ListTag className={`${listStyle} list-inside space-y-2 mb-6 text-gray-700 dark:text-dark-secondary pr-2 marker:text-blue-500 dark:marker:text-dark-accent marker:font-bold`}>
                      {(data.items || []).map((item: string, i: number) => (
                          <li key={i}>{item}</li>
                      ))}
                  </ListTag>
                </BlockWrapper>
            );
          }

          case BlockType.QUOTE:
            return (
               <BlockWrapper key={key}>
                 <blockquote className="relative my-8 pl-4 pr-8 py-5 border-r-4 border-blue-500 dark:border-dark-accent bg-blue-50/50 dark:bg-dark-card rounded-xl">
                    <QuoteIcon className="absolute top-4 right-2 text-blue-200 dark:text-gray-600" size={24} />
                    <p className="text-lg font-bold italic text-gray-800 dark:text-dark-primary relative z-10 mb-2 leading-relaxed">
                        "{data.text}"
                    </p>
                    {data.author && (
                        <footer className="text-xs font-bold text-gray-500 dark:text-gray-400 relative z-10 flex items-center gap-2">
                            <span className="w-6 h-[1px] bg-gray-300 dark:bg-gray-600"></span>
                             {data.author}
                        </footer>
                    )}
                 </blockquote>
               </BlockWrapper>
            );
          
          case BlockType.CTA:
             return (
                 <BlockWrapper key={key}>
                   <div className="my-10 text-center">
                       <a 
                          href={data.ctaUrl || '#'} 
                          className="inline-flex items-center justify-center gap-2 bg-blue-600 dark:bg-dark-accent text-white w-full md:w-auto px-8 py-4 rounded-xl font-bold text-lg active:scale-95 transition-transform shadow-lg hover:bg-blue-700 dark:hover:bg-purple-600"
                       >
                          {data.text}
                          <ExternalLink size={20} />
                       </a>
                   </div>
                 </BlockWrapper>
             );

          case BlockType.ALERT: {
              const types = {
                  info: 'bg-blue-50 border-blue-100 text-blue-800 dark:bg-blue-900/20 dark:border-blue-900 dark:text-blue-200',
                  success: 'bg-green-50 border-green-100 text-green-800 dark:bg-green-900/20 dark:border-green-900 dark:text-green-200',
                  warning: 'bg-yellow-50 border-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-900 dark:text-yellow-200',
                  error: 'bg-red-50 border-red-100 text-red-800 dark:bg-red-900/20 dark:border-red-900 dark:text-red-200',
              };
              const colorClass = types[data.alertType as keyof typeof types] || types.info;
              return (
                  <BlockWrapper key={key}>
                    <div className={`my-6 p-4 rounded-xl border flex items-start gap-3 ${colorClass}`}>
                        <AlertTriangle size={20} className="shrink-0 mt-1 opacity-80" />
                        <div className="text-sm md:text-base leading-relaxed whitespace-pre-line font-medium">
                            {data.text}
                        </div>
                    </div>
                  </BlockWrapper>
              );
          }

          case BlockType.DIVIDER:
            return (
              <BlockWrapper key={key}>
                <div className="flex items-center justify-center my-10 opacity-20 dark:opacity-40">
                   <div className="w-16 h-1 bg-gray-400 rounded-full"></div>
                </div>
              </BlockWrapper>
            );

          default:
            return null;
        }
      })}
    </article>
  );
};

export default ArticleRenderer;