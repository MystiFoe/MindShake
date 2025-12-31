
import React from 'react';
import { FixedSizeList as List } from 'react-window';
import { MemoryRecord } from '../types';
import MemoryCard from './MemoryCard';

interface VirtualMemoryListProps {
  memories: MemoryRecord[];
  onDelete: (id: string) => void;
  width: number;
  height: number;
}

const VirtualMemoryList: React.FC<VirtualMemoryListProps> = ({ memories, onDelete, width, height }) => {
  const isDesktop = width >= 1024;
  const columnCount = isDesktop ? 2 : 1;
  const rowCount = Math.ceil(memories.length / columnCount);
  const rowHeight = isDesktop ? 540 : 500;

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const startIndex = index * columnCount;
    const items = memories.slice(startIndex, startIndex + columnCount);

    return (
      <div style={style} className="flex gap-10 px-4 md:px-0">
        {items.map(memory => (
          <div key={memory.id} className={`${isDesktop ? 'w-1/2' : 'w-full'} mb-10`}>
            <MemoryCard memory={memory} onDelete={onDelete} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <List
      height={height}
      itemCount={rowCount}
      itemSize={rowHeight}
      width={width}
      className="custom-scrollbar"
    >
      {Row}
    </List>
  );
};

export default VirtualMemoryList;
