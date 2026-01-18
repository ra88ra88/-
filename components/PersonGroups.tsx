
import React, { useMemo } from 'react';
import { PhotoMetadata } from '../types';
import { User } from 'lucide-react';

interface PersonGroupsProps {
  photos: PhotoMetadata[];
  onSelectPerson: (id: string) => void;
}

const PersonGroups: React.FC<PersonGroupsProps> = ({ photos, onSelectPerson }) => {
  const groups = useMemo(() => {
    const map = new Map<string, PhotoMetadata[]>();
    photos.forEach(photo => {
      photo.analysis?.faces.forEach(face => {
        const list = map.get(face.id) || [];
        list.push(photo);
        map.set(face.id, list);
      });
    });
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [photos]);

  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500">
        <User size={64} className="opacity-20 mb-4" />
        <p>尚未发现识别出的面孔。请尝试索引您的照片。</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8">
      {groups.map(([personId, pList]) => (
        <div 
          key={personId} 
          onClick={() => onSelectPerson(personId)}
          className="group cursor-pointer text-center"
        >
          <div className="relative mb-4">
            <div className="aspect-square rounded-full overflow-hidden border-4 border-slate-800 group-hover:border-blue-500 transition-colors bg-slate-800">
              <img 
                src={pList[0].thumbnail} 
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                alt={personId}
              />
            </div>
            <div className="absolute -bottom-2 right-4 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-lg">
              {pList.length} 张
            </div>
          </div>
          <h3 className="text-lg font-semibold text-white truncate">{personId.replace('_', ' ').toUpperCase()}</h3>
          <p className="text-sm text-slate-500">
            {pList[0].analysis?.faces.find(f => f.id === personId)?.ageEstimate || '未知年龄'}
          </p>
        </div>
      ))}
    </div>
  );
};

export default PersonGroups;
