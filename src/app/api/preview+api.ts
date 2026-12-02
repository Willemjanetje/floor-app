import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { mergeOpenAiKey, parseEnvFile, requireOpenAiKey } from '../../../server/env';
import { createFloorPreview, PreviewFailure, type PreviewCode } from '../../../server/preview';

const STATUS: Record<PreviewCode, number> = {
  'missing-image': 400,
  'image-too-large': 400,
  timeout: 504,
  'preview-failed': 502,
};

function loadKey(): string {
  let fromFile: Record<string, string> = {};
  try {
    fromFile = parseEnvFile(readFileSync(resolve(process.cwd(), '.env'), 'utf8'));
  } catch {
    fromFile = {};
  }
  return requireOpenAiKey(mergeOpenAiKey(fromFile, process.env.OPENAI_API_KEY));
}

export async function POST(request: Request): Promise<Response> {
  let apiKey = '';
  try {
    apiKey = loadKey();
  } catch {
    console.error('Het vloervoorbeeld heeft geen OpenAI-sleutel uit .env gelezen.');
    return Response.json({ code: 'preview-failed' }, { status: STATUS['preview-failed'] });
  }
  try {
    const body: unknown = await request.json();
    const preview = await createFloorPreview(body, { apiKey, timeoutMs: 120000 });
    return Response.json(preview);
  } catch (error: unknown) {
    const code = error instanceof PreviewFailure ? error.code : 'preview-failed';
    const detail = error instanceof PreviewFailure ? error.detail : error instanceof Error ? error.name : 'Error';
    const safeDetail = detail.replace(/sk-[A-Za-z0-9_-]+/g, '[sleutel]').slice(0, 300);
    console.error('Het vloervoorbeeld mislukte:', safeDetail);
    return Response.json({ code }, { status: STATUS[code] });
  }
}
