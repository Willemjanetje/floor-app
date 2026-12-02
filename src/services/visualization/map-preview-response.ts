import { AppError } from '@/lib/app-error';
import { tintForColor } from '@/lib/labels';
import type { PreviewRequest, PreviewResult } from '@/types/room';

export function mapPreviewResponse(body: unknown, input: PreviewRequest): PreviewResult {
  if (!body || typeof body !== 'object') {
    throw new AppError('preview-failed');
  }
  const record = body as Record<string, unknown>;
  const id = record.id;
  const previewImageUri = record.previewImageUri;
  if (typeof id !== 'string' || id.length === 0) {
    throw new AppError('preview-failed');
  }
  if (typeof previewImageUri !== 'string' || !previewImageUri.startsWith('data:image/')) {
    throw new AppError('preview-failed');
  }
  return {
    id,
    roomImageUri: input.roomImageUri,
    productId: input.productId,
    tint: tintForColor(input.color),
    previewImageUri,
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
}
