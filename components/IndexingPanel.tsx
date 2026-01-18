
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { analyzeImage } from '../services/ai'; // Changed import to unified service
import { Loader2, CheckCircle2 } from 'lucide-react';

interface IndexingPanelProps {
  handle: FileSystemDirectoryHandle;
  onComplete: () => void;
}

const IndexingPanel: React.FC<IndexingPanelProps> = ({ handle, onComplete }) => {
  const [status, setStatus] = useState<'scanning' | 'analyzing' | 'complete'>('scanning');
  const [totalFiles, setTotalFiles] = useState(0);
  const [processedCount, setProcessedCount] = useState(0);
  const [currentFile, setCurrentFile] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const runIndexing = async () => {
      setStatus('scanning');
      const files: File[] = [];

      async function scan(dirHandle: FileSystemDirectoryHandle) {
        // @ts-ignore
        for await (const entry of dirHandle.values()) {
          if (entry.kind === 'file') {
            const fileHandle = entry as FileSystemFileHandle;
            const file = await fileHandle.getFile();
            if (file.type.startsWith('image/')) {
              files.push(file);
            }
          } else if (entry.kind === 'directory') {
            await scan(entry as FileSystemDirectoryHandle);
          }
        }
      }

      try {
        await scan(handle);
      } catch (err) {
        console.error("扫描目录失败", err);
      }

      if (!active) return;

      setTotalFiles(files.length);
      setStatus('analyzing');

      for (let i = 0; i < files.length; i++) {
        if (!active) break;
        const file = files[i];
        setCurrentFile(file.name);

        const existing = await dbService.getPhoto(file.name + file.lastModified);
        if (existing && existing.analysis) {
          setProcessedCount(i + 1);
          continue;
        }

        try {
          const reader = new FileReader();
          const base64Promise = new Promise<string>((resolve) => {
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.readAsDataURL(file);
          });
          const base64Data = await base64Promise;

          const thumbPromise = new Promise<string>((resolve) => {
            const readerT = new FileReader();
            readerT.onload = () => resolve(readerT.result as string);
            readerT.readAsDataURL(file);
          });
          const thumbnail = await thumbPromise;

          const analysis = await analyzeImage(base64Data, file.name);

          await dbService.savePhoto({
            id: file.name + file.lastModified,
            name: file.name,
            lastModified: file.lastModified,
            size: file.size,
            type: file.type,
            thumbnail,
            analysis
          });
        } catch (err: any) {
          console.error(`分析文件失败 ${file.name}:`, err);
          setError(err.message || "未知错误");
          // Continue with next file
        }

        setProcessedCount(i + 1);
      }

      if (active) {
        setStatus('complete');
        setTimeout(onComplete, 1500);
      }
    };

    runIndexing();
    return () => { active = false; };
  }, [handle, onComplete]);

  const progress = totalFiles > 0 ? (processedCount / totalFiles) * 100 : 0;

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-md mx-auto space-y-8 text-center">
      {status === 'scanning' && (
        <>
          <Loader2 className="animate-spin text-blue-500" size={64} />
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">正在扫描目录</h2>
            <p className="text-slate-400">正在搜索本地文件夹中的图片资源...</p>
          </div>
        </>
      )}

      {status === 'analyzing' && (
        <>
          <div className="relative w-32 h-32">
            <svg className="w-full h-full -rotate-90">
              <circle cx="64" cy="64" r="60" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-800" />
              <circle 
                cx="64" cy="64" r="60" fill="none" stroke="currentColor" strokeWidth="8" 
                className="text-blue-500 transition-all duration-300" 
                strokeDasharray={`${2 * Math.PI * 60}`}
                strokeDashoffset={`${2 * Math.PI * 60 * (1 - progress / 100)}`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-xl font-bold text-white">
              {Math.round(progress)}%
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">正在分析回忆</h2>
            <p className="text-slate-400">正在使用 AI 识别面部和场景...</p>
            {error && <p className="text-red-400 text-xs mt-2 font-bold">{error}</p>}
            <p className="text-xs text-blue-400 mt-4 truncate max-w-xs">{currentFile}</p>
            <p className="text-sm text-slate-500 mt-1">已处理 {processedCount} / {totalFiles}</p>
          </div>
        </>
      )}

      {status === 'complete' && (
        <>
          <CheckCircle2 className="text-green-500" size={64} />
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">索引完成</h2>
            <p className="text-slate-400">您的照片库现在已经完成智能化。</p>
          </div>
        </>
      )}
    </div>
  );
};

export default IndexingPanel;
