import { request as httpsRequest } from 'node:https';

export const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

const COLOR_WORDS: Record<string, string> = {
  light: 'licht',
  natural: 'naturel',
  beige: 'beige',
  brown: 'bruin',
  grey: 'grijs',
  dark: 'donker',
  black: 'zwart',
};

export type PreviewCode = 'missing-image' | 'image-too-large' | 'timeout' | 'preview-failed';

export class PreviewFailure extends Error {
  readonly code: PreviewCode;
  readonly detail: string;

  constructor(code: PreviewCode, detail = '') {
    super(code);
    this.name = 'PreviewFailure';
    this.code = code;
    this.detail = detail;
  }
}

export function decodedByteLength(base64: string): number {
  const cleaned = base64.replace(/\s/g, '');
  if (!cleaned) return 0;
  const padding = cleaned.endsWith('==') ? 2 : cleaned.endsWith('=') ? 1 : 0;
  return Math.floor((cleaned.length * 3) / 4) - padding;
}

export function floorEditPrompt(productName: string, color: string, details = ''): string {
  const tone = COLOR_WORDS[color] ?? color.trim();
  const name = productName.trim() || 'de gekozen demovloer';
  const extra = details.trim() ? ` Eigenschappen: ${details.trim()}.` : '';
  return [
    `Bewerk deze bestaande foto. Verander alleen het vloeroppervlak zodat het lijkt op deze demovloer: ${name} (${tone}).${extra}`,
    'De foto moet verder exact hetzelfde blijven: dezelfde camerastand, dezelfde uitsnede, dezelfde muren, hetzelfde plafond, dezelfde ramen, dezelfde deuren, dezelfde meubels, dezelfde spullen, dezelfde plekken en hetzelfde licht.',
    'Maak de kamer niet netter, verplaats niets, en voeg niets toe of haal niets weg.',
    'Verzin geen productnaam, prijs of winkel.',
  ].join(' ');
}

export function outputSizeForImage(bytes: Uint8Array): '1024x1024' | '1536x1024' | '1024x1536' | 'auto' {
  const size = readImageSize(bytes);
  if (!size) return 'auto';
  const ratio = size.width / size.height;
  if (ratio > 1.15) return '1536x1024';
  if (ratio < 0.87) return '1024x1536';
  return '1024x1024';
}

function readImageSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length >= 24 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { width: readU32(bytes, 16), height: readU32(bytes, 20) };
  }
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    return readJpegSize(bytes);
  }
  return null;
}

function readU32(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] ?? 0) << 24) | ((bytes[offset + 1] ?? 0) << 16) | ((bytes[offset + 2] ?? 0) << 8) | (bytes[offset + 3] ?? 0);
}

function readJpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  let offset = 2;
  while (offset + 8 < bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    const marker = bytes[offset + 1] ?? 0;
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      const height = ((bytes[offset + 5] ?? 0) << 8) | (bytes[offset + 6] ?? 0);
      const width = ((bytes[offset + 7] ?? 0) << 8) | (bytes[offset + 8] ?? 0);
      return width && height ? { width, height } : null;
    }
    const length = ((bytes[offset + 2] ?? 0) << 8) | (bytes[offset + 3] ?? 0);
    if (length < 2) return null;
    offset += 2 + length;
  }
  return null;
}

type PreviewInput = {
  roomImageBase64: string;
  mimeType: string;
  productId: string;
  productName: string;
  color: string;
  details: string;
};

export type FloorPreview = {
  id: string;
  previewImageUri: string;
};

type PreviewDeps = {
  apiKey: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxBytes?: number;
  createId?: () => string;
};

function readInput(value: unknown): PreviewInput {
  if (!value || typeof value !== 'object') {
    throw new PreviewFailure('preview-failed');
  }
  const record = value as Record<string, unknown>;
  const roomImageBase64 = record.roomImageBase64;
  const productId = record.productId;
  const productName = record.productName;
  const color = record.color;
  const mimeType = record.mimeType;
  const details = record.details;
  if (typeof roomImageBase64 !== 'string' || roomImageBase64.trim().length === 0) {
    throw new PreviewFailure('missing-image');
  }
  if (typeof productId !== 'string' || typeof productName !== 'string' || typeof color !== 'string') {
    throw new PreviewFailure('preview-failed');
  }
  const normalizedMime = typeof mimeType === 'string' && mimeType.startsWith('image/') ? mimeType : 'image/jpeg';
  return {
    roomImageBase64: roomImageBase64.trim(),
    mimeType: normalizedMime,
    productId,
    productName,
    color,
    details: typeof details === 'string' ? details : '',
  };
}

function describeOpenAiError(text: string): string {
  try {
    const payload = JSON.parse(text) as { error?: { code?: unknown; type?: unknown; message?: unknown } };
    const code = typeof payload.error?.code === 'string' ? payload.error.code : '';
    const kind = typeof payload.error?.type === 'string' ? payload.error.type : '';
    const message = typeof payload.error?.message === 'string' ? payload.error.message : '';
    return [code, kind, message].filter(Boolean).join(' ').replace(/sk-[A-Za-z0-9_-]+/g, '[sleutel]').slice(0, 240);
  } catch {
    return text.replace(/sk-[A-Za-z0-9_-]+/g, '[sleutel]').slice(0, 240);
  }
}

function postOpenAiEdit(apiKey: string, form: FormData, timeoutMs: number): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const prepared = new Request('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
    prepared.arrayBuffer().then((payloadBuffer) => {
      const payload = Buffer.from(payloadBuffer);
      const contentType = prepared.headers.get('content-type') ?? 'multipart/form-data';
      const req = httpsRequest(
        'https://api.openai.com/v1/images/edits',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': contentType,
            'Content-Length': String(payload.length),
          },
          timeout: timeoutMs,
        },
        (res) => {
          const chunks: Buffer[] = [];
          res.on('data', (chunk: Buffer) => chunks.push(chunk));
          res.on('end', () => {
            resolve({ status: res.statusCode ?? 500, text: Buffer.concat(chunks).toString('utf8') });
          });
        },
      );
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('timeout'));
      });
      req.on('error', reject);
      req.end(payload);
    }, reject);
  });
}

function fileNameFor(mimeType: string): string {
  if (mimeType.includes('png')) return 'room.png';
  if (mimeType.includes('webp')) return 'room.webp';
  return 'room.jpg';
}

export async function createFloorPreview(body: unknown, deps: PreviewDeps): Promise<FloorPreview> {
  const input = readInput(body);
  const byteLength = decodedByteLength(input.roomImageBase64);
  if (byteLength > (deps.maxBytes ?? MAX_IMAGE_BYTES)) {
    throw new PreviewFailure('image-too-large');
  }

  const bytes = Buffer.from(input.roomImageBase64, 'base64');
  const form = new FormData();
  form.append('model', 'gpt-image-1');
  form.append('input_fidelity', 'high');
  form.append('size', outputSizeForImage(bytes));
  form.append('prompt', floorEditPrompt(input.productName, input.color, input.details));
  form.append('image', new Blob([bytes], { type: input.mimeType }), fileNameFor(input.mimeType));

  const timeoutMs = deps.timeoutMs ?? 120000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const outcome = deps.fetchImpl
      ? await (async () => {
          const response = await deps.fetchImpl!('https://api.openai.com/v1/images/edits', {
            method: 'POST',
            headers: { Authorization: `Bearer ${deps.apiKey}` },
            body: form,
            signal: controller.signal,
          });
          return { status: response.status, text: await response.text() };
        })()
      : await postOpenAiEdit(deps.apiKey, form, timeoutMs);
    if (outcome.status < 200 || outcome.status >= 300) {
      const detail = describeOpenAiError(outcome.text);
      console.error('OpenAI weigerde het voorbeeld. Status:', outcome.status, detail);
      throw new PreviewFailure('preview-failed', `status ${outcome.status} ${detail}`);
    }
    const payload: unknown = JSON.parse(outcome.text);
    const data =
      payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data)
        ? (payload as { data: unknown[] }).data[0]
        : null;
    const encoded =
      data && typeof data === 'object' && typeof (data as { b64_json?: unknown }).b64_json === 'string'
        ? (data as { b64_json: string }).b64_json
        : '';
    if (!encoded) {
      throw new PreviewFailure('preview-failed', 'antwoord zonder beeld');
    }
    const id = deps.createId?.() ?? `preview-${input.productId}-${Date.now().toString(36)}`;
    return {
      id,
      previewImageUri: `data:image/png;base64,${encoded}`,
    };
  } catch (error: unknown) {
    if (error instanceof PreviewFailure) {
      throw error;
    }
    if (controller.signal.aborted) {
      throw new PreviewFailure('timeout');
    }
    const message = error instanceof Error ? error.message : 'onbekend';
    const cause = error instanceof Error && 'cause' in error && error.cause instanceof Error ? error.cause.message : '';
    throw new PreviewFailure('preview-failed', `${message} ${cause}`.replace(/sk-[A-Za-z0-9_-]+/g, '[sleutel]').slice(0, 240));
  } finally {
    clearTimeout(timer);
  }
}
