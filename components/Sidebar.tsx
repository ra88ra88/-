
import React from 'react';
import { LayoutGrid, Users, BookHeart, FolderOpen, ScanSearch, Settings as SettingsIcon } from 'lucide-react';
import { ViewType } from '../types';

interface SidebarProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  photoCount: number;
  onSelectDir: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, photoCount, onSelectDir }) => {
  const menuItems = [
    { id: 'gallery', label: '所有照片', icon: LayoutGrid },
    { id: 'people', label: '人脸分组', icon: Users },
    { id: 'album', label: '成长画册', icon: BookHeart },
    { id: 'indexing', label: '导入与索引', icon: ScanSearch },
    { id: 'settings', label: '系统设置', icon: SettingsIcon },
  ];

  return (
    <aside className="w-64 bg-slate-950 flex flex-col h-full border-r border-slate-800/50">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
          <ScanSearch className="text-white" size={24} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white">Lumina</h1>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as ViewType)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              currentView === item.id 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">存储状态</p>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-300">已索引资源</span>
            <span className="text-sm font-semibold text-white">{photoCount}</span>
          </div>
          <button 
            onClick={onSelectDir}
            className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-colors border border-slate-700"
          >
            <FolderOpen size={16} />
            选择文件夹
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
