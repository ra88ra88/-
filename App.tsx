
import React, { useState, useEffect, useCallback } from 'react';
import { dbService } from './services/db';
import { PhotoMetadata, ViewType, AISettings, AIProvider } from './types';
import Sidebar from './components/Sidebar';
import ImageGallery from './components/ImageGallery';
import PersonGroups from './components/PersonGroups';
import GrowthAlbum from './components/GrowthAlbum';
import IndexingPanel from './components/IndexingPanel';
import Settings from './components/Settings';
import { updateAISettings } from './services/ai';
import { Camera, Search, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [photos, setPhotos] = useState<PhotoMetadata[]>([]);
  const [view, setView] = useState<ViewType>('gallery');
  const [isProcessing, setIsProcessing] = useState(false);
  const [directoryHandle, setDirectoryHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPhotoIds, setFilteredPhotoIds] = useState<string[] | null>(null);

  useEffect(() => {
    // Initialize AI settings from storage
    const storedConfig: AISettings = {
      provider: (localStorage.getItem('ai_provider') as AIProvider) || 'gemini',
      localEndpoint: localStorage.getItem('ai_endpoint') || 'http://localhost:11434',
      localModel: localStorage.getItem('ai_model') || 'llama3-vision'
    };
    updateAISettings(storedConfig);

    const loadStored = async () => {
      const stored = await dbService.getAllPhotos();
      setPhotos(stored);
    };
    loadStored();
  }, []);

  const handleSelectDirectory = async () => {
    try {
      // @ts-ignore
      const handle = await window.showDirectoryPicker({
        mode: 'read'
      });
      setDirectoryHandle(handle);
      setView('indexing');
    } catch (err) {
      console.error('目录访问被拒绝', err);
    }
  };

  const onIndexingComplete = useCallback(async () => {
    const updated = await dbService.getAllPhotos();
    setPhotos(updated);
    setView('gallery');
  }, []);

  const renderContent = () => {
    switch (view) {
      case 'gallery':
        return <ImageGallery photos={photos} activePhotoIds={filteredPhotoIds} />;
      case 'people':
        return <PersonGroups photos={photos} onSelectPerson={() => {}} />;
      case 'indexing':
        return directoryHandle ? (
          <IndexingPanel 
            handle={directoryHandle} 
            onComplete={onIndexingComplete}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <Camera size={64} className="mb-4 opacity-20" />
            <p>请选择一个目录以开始索引</p>
            <button 
              onClick={handleSelectDirectory}
              className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
            >
              立即选择文件夹
            </button>
          </div>
        );
      case 'album':
        return <GrowthAlbum photos={photos} />;
      case 'settings':
        return <Settings />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden select-none">
      <Sidebar 
        currentView={view} 
        setView={setView} 
        photoCount={photos.length}
        onSelectDir={handleSelectDirectory}
      />

      <main className="flex-1 flex flex-col min-w-0 bg-slate-900 border-l border-slate-800">
        <header className="h-16 flex items-center justify-between px-8 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
          <div className="flex-1 max-w-2xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text"
              placeholder="搜索关键词、人物或场景..."
              className="w-full bg-slate-800 border-none rounded-full py-2 pl-10 pr-4 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-4 ml-8">
            <div className="px-3 py-1 bg-slate-800 rounded-md text-xs font-medium text-slate-400 border border-slate-700">
              本地库: {photos.length} 
            </div>
            {isProcessing && <Loader2 className="animate-spin text-blue-500" size={20} />}
          </div>
        </header>

        <section className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {renderContent()}
        </section>
      </main>
    </div>
  );
};

export default App;
