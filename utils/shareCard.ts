
import { MemoryRecord } from '../types';

export async function generateShareCard(elementId: string): Promise<string | null> {
  const element = document.getElementById(elementId);
  if (!element) return null;

  try {
    // @ts-ignore
    const canvas = await window.html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: null,
    });
    return canvas.toDataURL('image/png');
  } catch (err) {
    console.error("Failed to rasterize neural asset:", err);
    return null;
  }
}

export function copyShareLink(memoryId: string) {
  const link = `${window.location.origin}/shared/${memoryId}`;
  navigator.clipboard.writeText(link);
  return link;
}

export function shareToTwitter(memory: MemoryRecord, userId: string = 'arch') {
  const text = `Just captured a memory with @MindShakeAI 🧠\n\n"${memory.title}"\n\nArchitect your second brain: ${window.location.origin}/ref/${userId}`;
  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

export function shareToLinkedIn(memory: MemoryRecord) {
  const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${window.location.origin}/shared/${memory.id}`)}`;
  window.open(url, '_blank');
}
