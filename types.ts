import React from 'react';

export enum BlockType {
  HEADING = 'heading',
  PARAGRAPH = 'paragraph',
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  QUOTE = 'quote',
  LIST = 'list',
  CTA = 'cta',
  DIVIDER = 'divider',
  ALERT = 'alert'
}

export enum HeadingLevel {
  H1 = 1,
  H2 = 2,
  H3 = 3,
  H4 = 4,
  H5 = 5,
  H6 = 6
}

export enum ArticleStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  PUBLISHED = 'published',
  ARCHIVED = 'archived'
}

// Generic Block Interface
export interface Block {
  id: string;
  type: BlockType;
  data: Record<string, any>;
  settings: Record<string, any>;
}

// Specific Interfaces for better type checking (optional usage in components)
export interface HeadingBlock extends Block {
  type: BlockType.HEADING;
  data: { text: string; level: number };
  settings: { align: 'right' | 'center' | 'left' | 'justify' };
}

export interface ParagraphBlock extends Block {
  type: BlockType.PARAGRAPH;
  data: { text: string };
  settings: { align: 'right' | 'center' | 'left' | 'justify' };
}

export interface ImageBlock extends Block {
  type: BlockType.IMAGE;
  data: { src: string; alt: string; caption: string; file?: File | null };
  settings: { size: 'small' | 'medium' | 'full' };
}

export interface VideoBlock extends Block {
  type: BlockType.VIDEO;
  data: { src: string; provider: 'upload' | 'aparat' | 'youtube'; ratio: '16:9' | '4:3'; caption: string; file?: File | null };
  settings: { autoplay: boolean };
}

export interface AudioBlock extends Block {
  type: BlockType.AUDIO;
  data: { src: string; title: string; caption?: string; file?: File | null };
  settings: { autoplay: boolean };
}

export interface ListBlock extends Block {
  type: BlockType.LIST;
  data: { items: string[] };
  settings: { style: 'ordered' | 'unordered' };
}

export interface QuoteBlock extends Block {
  type: BlockType.QUOTE;
  data: { text: string; author: string };
  settings: { align: 'right' | 'center' };
}

export interface ArticleMeta {
  title: string;
  slug: string;
  excerpt: string;
  featuredImage: string | null;
  showOnHomepage: boolean;
  displayOrder: number;
  displayStyle: 'card' | 'list' | 'slider';
  metaTitle: string;
  metaDescription: string;
  metaRobots: 'index, follow' | 'noindex, nofollow';
  keywords: string;
  status: ArticleStatus;
  publishDate: string;
  views: number;
}

export interface Article extends ArticleMeta {
  id: string;
  content: Block[]; 
  createdAt: string; 
  updatedAt: string; 
}

export interface ArticleVersion {
  id: string;
  articleId: string;
  versionNumber: number;
  title: string;
  content: Block[];
  status: ArticleStatus;
  createdAt: string;
  excerpt: string;
}

export interface ToolItem {
  type: BlockType;
  label: string;
  icon: React.ReactNode;
  category: 'text' | 'media' | 'interactive';
}

export interface MediaFile {
  id: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  name: string;
  createdAt: string;
}