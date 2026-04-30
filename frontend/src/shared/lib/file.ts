import { MaterialType } from '@/entities/material/model/types';

export function inferMaterialTypeByFileName(fileName: string): MaterialType | null {
  const lower = fileName.toLowerCase();

  if (lower.endsWith('.pdf')) return 'pdf';
  
  if (lower.endsWith('.html')) return 'statictest';

  // видео
  if (
    lower.endsWith('.mp4') ||
    lower.endsWith('.webm') ||
    lower.endsWith('.mov') ||
    lower.endsWith('.mkv') ||
    lower.endsWith('.avi')
  )
    return 'video';

  // изображения
  if (
    lower.endsWith('.png') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.gif') ||
    lower.endsWith('.webp')
  )
    return 'image';

  return null;
}

export function humanFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  const fixed = unit === 0 ? 0 : size >= 10 ? 1 : 2;
  return `${size.toFixed(fixed)} ${units[unit]}`;
}

export function getFilenameWithoutExtension(filename: string) {
  let idx = filename.lastIndexOf('.')
  if (idx == -1) return filename
  return filename.substring(0, idx)
}
