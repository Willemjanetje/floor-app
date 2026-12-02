import type { RealPreviewChoice } from '@/types/room';

export function previewMode(apiConfigured: boolean, choice: RealPreviewChoice): 'ask' | 'real' | 'demo' {
  if (!apiConfigured || choice === 'demo') {
    return 'demo';
  }
  if (choice === 'allow') {
    return 'real';
  }
  return 'ask';
}
