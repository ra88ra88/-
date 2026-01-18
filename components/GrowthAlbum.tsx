
import React, { useState, useMemo } from 'react';
import { PhotoMetadata } from '../types';
import { generateGrowthStory } from '../services/gemini';
import { Sparkles, ArrowRight, BookOpenCheck, Loader2 } from 'lucide-react';

interface GrowthAlbumProps {
  photos: PhotoMetadata[];
}

const GrowthAlbum: React.FC<GrowthAlbumProps> = ({ photos }) => {
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [story, setStory] = useState<string | null>(null);

  const people = useMemo(() => {
    const ids = new Set<string>();
    photos.forEach(p => p.analysis?.faces.forEach(f => ids.add(f.id)));
    return Array.from(ids);
  }, [photos]);

  const handleGenerate = async () => {
    if (!selectedPerson) return;
    setIsGenerating(true);
    try {
      const personPhotos = photos
        .filter(p => p.analysis?.faces.some(f => f.id === selectedPerson))
        .sort((a, b) => a.lastModified - b.lastModified);
      
      const descriptions = personPhotos.map(p => 
        `[${new Date(p.lastModified).toLocaleDateString()}] ${p.analysis?.description}`
      );

      const aiStory = await generateGrowthStory(selectedPerson, descriptions);
      setStory(aiStory);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!selectedPerson && !story) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="text-center mb-12">
          <div className="inline-flex p-4 rounded-2xl bg-indigo-500/20 text-indigo-400 mb-4">
            <Sparkles size={32} />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">AI 成长画册生成器</h2>
          <p className="text-slate-400">选择一个人物，我们将根据时间轴为您谱写一段动人的 AI 叙事。</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {people.map(id => (
            <button
              key={id}
              onClick={() => setSelectedPerson(id)}
              className="p-4 rounded-xl bg-slate-800 border border-slate-700 hover:border-indigo-500 transition-all text-left flex items-center justify-between group"
            >
              <span className="font-medium text-slate-200">{id.replace('_', ' ').toUpperCase()}</span>
              <ArrowRight className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-500" size={18} />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <Loader2 className="animate-spin text-indigo-500" size={48} />
        <h2 className="text-xl font-bold text-white">正在编织故事...</h2>
        <p className="text-slate-400">Gemini 正在深度分析照片中的每一刻回忆。</p>
      </div>
    );
  }

  if (story) {
    const personPhotos = photos
      .filter(p => p.analysis?.faces.some(f => f.id === selectedPerson))
      .sort((a, b) => a.lastModified - b.lastModified);

    return (
      <div className="max-w-4xl mx-auto pb-20">
        <button 
          onClick={() => { setStory(null); setSelectedPerson(null); }}
          className="mb-8 text-slate-400 hover:text-white flex items-center gap-2"
        >
          <ArrowRight className="rotate-180" size={18} />
          返回选择
        </button>

        <div className="prose prose-invert max-w-none">
          <div className="mb-12 text-center">
            <BookOpenCheck size={48} className="mx-auto mb-4 text-indigo-500" />
            <h1 className="text-4xl font-extrabold text-white mb-4">{selectedPerson?.toUpperCase()} 的成长历程</h1>
          </div>
          
          <div className="bg-slate-800/50 border border-slate-700 p-8 rounded-3xl mb-12 shadow-2xl">
            <div className="whitespace-pre-wrap leading-relaxed text-slate-300">
              {story}
            </div>
          </div>

          <h3 className="text-2xl font-bold text-white mb-8">记忆时间轴</h3>
          <div className="relative border-l-2 border-slate-800 ml-4 space-y-12">
            {personPhotos.map((p, idx) => (
              <div key={p.id} className="relative pl-10">
                <div className="absolute -left-[11px] top-0 w-5 h-5 bg-indigo-500 rounded-full border-4 border-slate-900 shadow-sm" />
                <div className="flex flex-col md:flex-row gap-8 items-start">
                  <div className="w-full md:w-64 flex-shrink-0 aspect-square rounded-2xl overflow-hidden bg-slate-800 shadow-xl ring-1 ring-white/10">
                    <img src={p.thumbnail} className="w-full h-full object-cover" alt="" />
                  </div>
                  <div className="flex-1 pt-2">
                    <p className="text-indigo-400 font-bold mb-1">{new Date(p.lastModified).toLocaleDateString()}</p>
                    <p className="text-slate-300 leading-relaxed">{p.analysis?.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-20 text-center">
      <h2 className="text-2xl font-bold mb-4">已选人物: {selectedPerson}</h2>
      <button
        onClick={handleGenerate}
        className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/20 transition-all"
      >
        立即生成故事
      </button>
    </div>
  );
};

export default GrowthAlbum;
