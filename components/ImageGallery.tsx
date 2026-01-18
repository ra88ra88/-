
import React from 'react';
import { PhotoMetadata } from '../types';

interface GalleryProps {
  photos: PhotoMetadata[];
  activePhotoIds: string[] | null;
}

const ImageGallery: React.FC<GalleryProps> = ({ photos, activePhotoIds }) => {
  const displayPhotos = activePhotoIds 
    ? photos.filter(p => activePhotoIds.includes(p.id)) 
    : photos;

  if (displayPhotos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500">
        <p className="text-lg">未找到匹配条件的照片</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {displayPhotos.map((photo) => (
        <div key={photo.id} className="group relative aspect-square rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 transition-all hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/50">
          {photo.thumbnail ? (
            <img 
              src={photo.thumbnail} 
              alt={photo.name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600">
              无预览图
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
            <p className="text-white text-sm font-medium truncate mb-1">{photo.name}</p>
            <div className="flex flex-wrap gap-1">
              {photo.analysis?.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-[10px] bg-white/20 backdrop-blur-md text-white px-2 py-0.5 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ImageGallery;
