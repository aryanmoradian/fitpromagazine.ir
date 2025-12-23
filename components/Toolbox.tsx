import React from 'react';
import { BlockType, ToolItem } from '../types';
import { 
  Type, Heading1, Image as ImageIcon, Video, Mic, 
  Quote, ListOrdered, MousePointerClick, AlertTriangle, Minus,
  Layout
} from 'lucide-react';

interface ToolboxProps {
  onAddBlock: (type: BlockType) => void;
}

const tools: ToolItem[] = [
  { type: BlockType.PARAGRAPH, label: 'پاراگراف', icon: <Type size={18} />, category: 'text' },
  { type: BlockType.HEADING, label: 'تیتر', icon: <Heading1 size={18} />, category: 'text' },
  { type: BlockType.LIST, label: 'لیست', icon: <ListOrdered size={18} />, category: 'text' },
  { type: BlockType.QUOTE, label: 'نقل قول', icon: <Quote size={18} />, category: 'text' },
  
  { type: BlockType.IMAGE, label: 'تصویر', icon: <ImageIcon size={18} />, category: 'media' },
  { type: BlockType.VIDEO, label: 'ویدیو', icon: <Video size={18} />, category: 'media' },
  { type: BlockType.AUDIO, label: 'صوت', icon: <Mic size={18} />, category: 'media' },
  
  { type: BlockType.CTA, label: 'دکمه (CTA)', icon: <MousePointerClick size={18} />, category: 'interactive' },
  { type: BlockType.ALERT, label: 'هشدار/نکته', icon: <AlertTriangle size={18} />, category: 'interactive' },
  { type: BlockType.DIVIDER, label: 'جداکننده', icon: <Minus size={18} />, category: 'interactive' },
];

const Toolbox: React.FC<ToolboxProps> = ({ onAddBlock }) => {
  const renderCategory = (category: string, title: string) => (
    <div className="mb-6">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 px-2">
        {title}
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {tools.filter(t => t.category === category).map((tool) => (
          <button
            key={tool.type}
            onClick={() => onAddBlock(tool.type)}
            className="flex flex-col items-center justify-center p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 hover:shadow-sm transition-all duration-200 group"
          >
            <div className="text-gray-600 group-hover:text-blue-600 mb-2">
              {tool.icon}
            </div>
            <span className="text-xs font-medium text-gray-700 group-hover:text-blue-700">
              {tool.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="h-full bg-gray-50 border-l border-gray-200 p-4 overflow-y-auto">
      <div className="mb-6 flex items-center gap-2 text-gray-800">
        <Layout size={20} />
        <h2 className="font-bold text-lg">ابزارها</h2>
      </div>
      
      {renderCategory('text', 'متنی')}
      {renderCategory('media', 'رسانه‌ای')}
      {renderCategory('interactive', 'تعاملی')}
    </div>
  );
};

export default Toolbox;