import  { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(... inputs: ClassValue[] ) {
  return twMerge(clsx(inputs))
}
export const formatSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
};

export const generateUUID = () => crypto.randomUUID();
