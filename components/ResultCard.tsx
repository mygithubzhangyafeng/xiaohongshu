
import React, { useState } from 'react';
import { GeneratedContent } from '../types';

interface ResultCardProps {
  content: GeneratedContent;
  onDelete: (id: string) => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ content, onDelete }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    const textToCopy = `${content.title}\n\n${content.body}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  return (
    <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-xl group">
      <div className="md:flex">
        {/* Image */}
        <div className="md:w-2/5 relative overflow-hidden">
          <img 
            src={content.imageUrl} 
            alt={content.title}
            className="w-full h-72 md:h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black text-gray-800 shadow-sm uppercase tracking-tighter">
              {content.assetType}
            </span>
            <span className="bg-red-500 px-3 py-1 rounded-full text-[10px] font-black text-white shadow-sm">
              {content.style}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="md:w-3/5 p-8 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-4 leading-tight">
              {content.title}
            </h3>
            <div className="text-gray-600 text-sm whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto mb-6 pr-2 custom-scrollbar">
              {content.body}
            </div>
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-gray-50">
            <span className="text-[10px] font-bold text-gray-300">
              {new Date(content.timestamp).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
            <div className="flex gap-2">
              <button 
                onClick={copyToClipboard}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold transition-all ${
                  copied ? 'bg-green-500 text-white shadow-lg shadow-green-100' : 'bg-gray-900 text-white hover:bg-red-500 shadow-lg shadow-gray-200 hover:shadow-red-200'
                }`}
              >
                <i className={`fas ${copied ? 'fa-check' : 'fa-copy'}`}></i>
                {copied ? '已复制' : '复制文案'}
              </button>
              <button 
                onClick={() => onDelete(content.id)}
                className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-red-500 transition-colors"
              >
                <i className="fas fa-trash-alt text-sm"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #eee; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default ResultCard;
