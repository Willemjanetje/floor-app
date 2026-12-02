import { createMockVisualizationAdapter, type VisualizationAdapter } from '@/services/visualization/mock-adapter';
import { createRemoteVisualizationAdapter } from '@/services/visualization/remote-adapter';

export function chooseVisualizationAdapter(apiUrl: string | null | undefined): 'mock' | 'remote' {
  return apiUrl?.trim() ? 'remote' : 'mock';
}

export function createVisualizationAdapter(apiUrl: string | null | undefined): VisualizationAdapter {
  const trimmed = apiUrl?.trim();
  if (!trimmed) {
    return createMockVisualizationAdapter();
  }
  return createRemoteVisualizationAdapter({ apiUrl: trimmed });
}

