
import React, { useState, useEffect } from 'react';
import { AssetType, GenerationStyle, GeneratedContent } from './types';
import { generateXHSContent, generateXHSImage } from './services/geminiService';
import ResultCard from './components/ResultCard';

const App: React.FC = () => {
  const [selectedType, setSelectedType] = useState<AssetType>(AssetType.LAPTOP);
  const [selectedStyle, setSelectedStyle] = useState<GenerationStyle>(GenerationStyle.EMOTIONAL);
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<GeneratedContent[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadingMessages = [
    "正在构思爆款标题...",
    "正在加入热门 Emoji...",
    "AI 正在为你拍摄质感配图...",
    "正在寻找流量标签...",
    "内容即将出炉，请稍后..."
  ];
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);

  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % loadingMessages.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  useEffect(() => {
    const saved = localStorage.getItem('xhs_v2_generations');
    if (saved) {
      try { setResults(JSON.parse(saved)); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('xhs_v2_generations', JSON.stringify(results));
  }, [results]);

  const handleGenerate = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setError(null);
    
    try {
      const textData = await generateXHSContent(selectedType, selectedStyle);
      const imageUrl = await generateXHSImage(textData.imagePrompt);

      const newResult: GeneratedContent = {
        id: Date.now().toString(),
        title: textData.title,
        body: textData.content,
        imageUrl: imageUrl,
        timestamp: Date.now(),
        assetType: selectedType,
        style: selectedStyle,
      };

      setResults(prev => [newResult, ...prev]);
    } catch (err: any) {
      setError("AI 罢工了，请稍后再试一次！");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = (id: string) => {
    setResults(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB]">
      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-red-500 w-8 h-8 rounded-lg flex items-center justify-center">
              <i className="fas fa-bolt text-white text-sm"></i>
            </div>
            <h1 className="font-bold text-gray-800">小红书·回血神器</h1>
          </div>
          <span className="text-[10px] bg-red-50 text-red-500 px-2 py-1 rounded-full font-bold">V2.0 创新版</span>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-gray-200/50 border border-gray-100 mb-12">
          {/* Asset Selection */}
          <div className="mb-8">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 block">1. 选择物资类型</label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {Object.values(AssetType).map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`py-3 rounded-2xl transition-all flex flex-col items-center gap-1 border-2 ${
                    selectedType === type ? 'border-red-500 bg-red-50 text-red-600' : 'border-gray-50 bg-gray-50 text-gray-400 hover:border-gray-200'
                  }`}
                >
                  <i className={`text-lg fas ${
                    type === AssetType.LAPTOP ? 'fa-laptop' :
                    type === AssetType.CAMERA ? 'fa-camera' :
                    type === AssetType.PHONE ? 'fa-mobile-alt' :
                    type === AssetType.WATCH ? 'fa-clock' :
                    type === AssetType.BAG ? 'fa-briefcase' : 'fa-box'
                  }`}></i>
                  <span className="text-[10px] font-bold">{type}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Style Selection */}
          <div className="mb-10">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 block">2. 设定文案语气</label>
            <div className="flex flex-wrap gap-2">
              {Object.values(GenerationStyle).map((style) => (
                <button
                  key={style}
                  onClick={() => setSelectedStyle(style)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                    selectedStyle === style ? 'bg-gray-900 text-white border-gray-900 shadow-lg' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`w-full py-5 rounded-3xl text-white font-black text-lg transition-all flex items-center justify-center gap-3 overflow-hidden relative ${
              isGenerating ? 'bg-gray-300' : 'bg-red-500 hover:bg-red-600 shadow-xl shadow-red-200'
            }`}
          >
            {isGenerating ? (
              <div className="flex flex-col items-center">
                <i className="fas fa-circle-notch fa-spin mb-1"></i>
                <span className="text-sm">{loadingMessages[loadingMsgIdx]}</span>
              </div>
            ) : (
              <>
                <span>🚀 生成今日爆款</span>
                <i className="fas fa-chevron-right text-sm"></i>
              </>
            )}
          </button>
          
          {error && <p className="text-red-500 text-center text-xs mt-4 font-medium">{error}</p>}
        </div>

        {/* History */}
        <div className="space-y-10">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-100"></div>
            <h2 className="text-xs font-black text-gray-300 uppercase tracking-[0.2em]">创作实验室作品集</h2>
            <div className="h-px flex-1 bg-gray-100"></div>
          </div>

          {results.length === 0 && !isGenerating ? (
            <div className="py-20 text-center opacity-30 italic text-gray-400">
              等待你的灵感爆发...
            </div>
          ) : (
            results.map((result) => (
              <ResultCard key={result.id} content={result} onDelete={handleDelete} />
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
