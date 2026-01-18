
import React, { useState } from 'react';
import { AISettings, AIProvider } from '../types';
import { updateAISettings } from '../services/ai';
import { Save, Server, Cloud, Info } from 'lucide-react';

const Settings: React.FC = () => {
  const [config, setConfig] = useState<AISettings>({
    provider: (localStorage.getItem('ai_provider') as AIProvider) || 'gemini',
    localEndpoint: localStorage.getItem('ai_endpoint') || 'http://localhost:11434',
    localModel: localStorage.getItem('ai_model') || 'llama3-vision'
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('ai_provider', config.provider);
    localStorage.setItem('ai_endpoint', config.localEndpoint);
    localStorage.setItem('ai_model', config.localModel);
    updateAISettings(config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto py-12">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-blue-600/20 rounded-2xl text-blue-400">
          <Server size={32} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white">系统设置</h2>
          <p className="text-slate-400">配置您的 AI 算力来源</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-8">
          <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">AI 处理器</label>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setConfig({...config, provider: 'gemini'})}
              className={`flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all ${config.provider === 'gemini' ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700 bg-slate-900/50 hover:border-slate-500'}`}
            >
              <Cloud size={32} className={config.provider === 'gemini' ? 'text-blue-400' : 'text-slate-500'} />
              <div className="text-center">
                <p className="font-bold text-white">Gemini Cloud</p>
                <p className="text-xs text-slate-500 mt-1">云端超强算力，需联网</p>
              </div>
            </button>

            <button 
              onClick={() => setConfig({...config, provider: 'local'})}
              className={`flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all ${config.provider === 'local' ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 bg-slate-900/50 hover:border-slate-500'}`}
            >
              <Server size={32} className={config.provider === 'local' ? 'text-indigo-400' : 'text-slate-500'} />
              <div className="text-center">
                <p className="font-bold text-white">本地 Ollama</p>
                <p className="text-xs text-slate-500 mt-1">100% 离线，保护隐私</p>
              </div>
            </button>
          </div>
        </div>

        {config.provider === 'local' && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-8 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">服务地址 (Endpoint)</label>
              <input 
                type="text" 
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={config.localEndpoint}
                onChange={e => setConfig({...config, localEndpoint: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">模型名称 (Model Name)</label>
              <input 
                type="text" 
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={config.localModel}
                onChange={e => setConfig({...config, localModel: e.target.value})}
                placeholder="例如: llama3-vision"
              />
            </div>
            <div className="flex items-start gap-3 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
              <Info className="text-indigo-400 flex-shrink-0" size={20} />
              <p className="text-xs text-indigo-300 leading-relaxed">
                使用本地模式前，请确保您已安装 <a href="https://ollama.com" target="_blank" className="underline font-bold">Ollama</a> 并运行了指定的视觉模型。本地模型性能取决于您的显卡显存。
              </p>
            </div>
          </div>
        )}

        <button 
          onClick={handleSave}
          className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-xl shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
        >
          {saved ? '配置已保存!' : <><Save size={20} /> 保存配置</>}
        </button>
      </div>
    </div>
  );
};

export default Settings;
