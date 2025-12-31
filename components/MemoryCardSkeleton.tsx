
import React from 'react';

const MemoryCardSkeleton: React.FC = () => {
  return (
    <div className="glass-panel rounded-[28px] p-7 border-vault flex flex-col h-[500px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          <div className="w-20 h-5 rounded-full skeleton-shimmer"></div>
          <div className="w-16 h-5 rounded-full skeleton-shimmer"></div>
        </div>
      </div>

      <div className="h-6 w-3/4 rounded-lg skeleton-shimmer mb-4"></div>
      <div className="h-4 w-full rounded-md skeleton-shimmer mb-2"></div>
      <div className="h-4 w-full rounded-md skeleton-shimmer mb-2"></div>
      <div className="h-4 w-2/3 rounded-md skeleton-shimmer mb-6"></div>

      <div className="mt-4 mb-6 rounded-2xl aspect-video skeleton-shimmer"></div>

      <div className="flex gap-1.5 mb-8">
        {[1, 2, 3].map(i => (
          <div key={i} className="w-12 h-4 rounded-md skeleton-shimmer"></div>
        ))}
      </div>

      <div className="mt-auto pt-6 border-t border-vault flex items-center justify-between">
        <div className="w-20 h-3 rounded skeleton-shimmer"></div>
        <div className="w-16 h-3 rounded skeleton-shimmer"></div>
      </div>
    </div>
  );
};

export default MemoryCardSkeleton;
