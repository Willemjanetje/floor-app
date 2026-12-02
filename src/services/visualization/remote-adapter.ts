import { AppError, type AppErrorCode } from '@/lib/app-error';
import { bytesToBase64 } from '@/lib/bytes';
import { mapPreviewResponse } from '@/services/visualization/map-preview-response';
import type { VisualizationAdapter } from '@/services/visualization/mock-adapter';
import type { PreviewRequest, PreviewResult } from '@/types/room';

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

type RoomImage = {
  base64: string;
  mimeType: string;
};

type RemoteOptions = {
  apiUrl: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  readImage?: (uri: string) => Promise<RoomImage>;
};

const ERROR_CODES: AppErrorCode[] = [
  'offline',
  'missing-image',
  'image-too-large',
  'timeout',
  'preview-failed',
];

function isErrorCode(value: unknown): value is AppErrorCode {
  return typeof value === 'string' && ERROR_CODES.includes(value as AppErrorCode);
}

export async function readRoomImage(uri: string): Promise<RoomImage> {
  let response: Response;
  try {
    response = await fetch(uri);
  } catch {
    throw new AppError('missing-image');
  }
  if (!response.ok) {
    throw new AppError('missing-image');
  }
  const buffer = await response.arrayBuffer();
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new AppError('image-too-large');
  }
  const mimeType = response.headers.get('content-type')?.split(';')[0]?.trim() || 'image/jpeg';
  return {
    base64: bytesToBase64(new Uint8Array(buffer)),
    mimeType,
  };
}

export function createRemoteVisualizationAdapter(options: RemoteOptions): VisualizationAdapter {
  const timeoutMs = options.timeoutMs ?? 70000;
  const fetchImpl = options.fetchImpl ?? fetch;
  const readImage = options.readImage ?? readRoomImage;
  const endpoint = new URL('/api/preview', options.apiUrl).toString();

  return {
    id: 'remote-preview',
    isDemo: false,
    async generateFloorPreview(input: PreviewRequest): Promise<PreviewResult> {
      if (!input.roomImageUri) {
        throw new AppError('missing-image');
      }
      const image = await readImage(input.roomImageUri);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetchImpl(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomImageBase64: image.base64,
            mimeType: image.mimeType,
            productId: input.productId,
            productName: input.productName,
            color: input.color,
            details: input.details ?? '',
          }),
          signal: controller.signal,
        });
        const body: unknown = await response.json().catch(() => null);
        if (!response.ok) {
          const code =
            body && typeof body === 'object' && isErrorCode((body as { code?: unknown }).code)
              ? (body as { code: AppErrorCode }).code
              : 'preview-failed';
          throw new AppError(code);
        }
        return mapPreviewResponse(body, input);
      } catch (error: unknown) {
        if (error instanceof AppError) {
          throw error;
        }
        if (controller.signal.aborted) {
          throw new AppError('timeout');
        }
        throw new AppError('offline');
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
