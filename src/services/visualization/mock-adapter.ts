import { AppError } from '@/lib/app-error';
import { tintForColor } from '@/lib/labels';
import type { PreviewRequest, PreviewResult } from '@/types/room';

export interface VisualizationAdapter {
  id: string;
  isDemo: boolean;
  generateFloorPreview(input: PreviewRequest): Promise<PreviewResult>;
}

type MockOptions = {
  delayMs?: number;
  timeoutMs?: number;
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function createMockVisualizationAdapter(options: MockOptions = {}): VisualizationAdapter {
  const delayMs = options.delayMs ?? 1200;
  const timeoutMs = options.timeoutMs ?? 15000;

  return {
    id: 'mock-preview',
    isDemo: true,
    async generateFloorPreview(input) {
      if (!input.roomImageUri) {
        throw new AppError('missing-image');
      }
      if (delayMs > timeoutMs) {
        throw new AppError('timeout');
      }
      await sleep(delayMs);
      return {
        id: `preview-${input.productId}-${input.roomImageUri.length}`,
        roomImageUri: input.roomImageUri,
        productId: input.productId,
        tint: tintForColor(input.color),
        isDemo: true,
        createdAt: new Date().toISOString(),
      };
    },
  };
}

export const mockVisualizationAdapter = createMockVisualizationAdapter();
