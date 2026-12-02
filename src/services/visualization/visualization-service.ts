import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { resolvePreviewApiUrl } from '@/lib/preview-api-url';
import { createMockVisualizationAdapter, type VisualizationAdapter } from '@/services/visualization/mock-adapter';
import { createRemoteVisualizationAdapter } from '@/services/visualization/remote-adapter';
import type { PreviewRequest, PreviewResult } from '@/types/room';

let adapterOverride: VisualizationAdapter | null = null;

export function setVisualizationAdapter(next: VisualizationAdapter): void {
  adapterOverride = next;
}

export function currentPreviewApiUrl(): string | undefined {
  const webOrigin =
    Platform.OS === 'web' && typeof globalThis !== 'undefined' && 'location' in globalThis
      ? (globalThis as { location?: { origin?: string } }).location?.origin
      : undefined;
  return resolvePreviewApiUrl({
    webOrigin,
    hostUri: Constants.expoConfig?.hostUri,
    configuredUrl: process.env.EXPO_PUBLIC_API_URL,
  });
}

export function isRealPreviewConfigured(): boolean {
  return Boolean(currentPreviewApiUrl());
}

export async function generateFloorPreview(input: PreviewRequest): Promise<PreviewResult> {
  if (adapterOverride) {
    return adapterOverride.generateFloorPreview(input);
  }
  const apiUrl = currentPreviewApiUrl();
  const adapter = apiUrl ? createRemoteVisualizationAdapter({ apiUrl, timeoutMs: 130000 }) : createMockVisualizationAdapter();
  return adapter.generateFloorPreview(input);
}

export async function generateDemoFloorPreview(input: PreviewRequest): Promise<PreviewResult> {
  return createMockVisualizationAdapter().generateFloorPreview(input);
}
