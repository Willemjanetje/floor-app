import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { MISSING_KEY_MESSAGE, mergeOpenAiKey, parseEnvFile, requireOpenAiKey } from './env';
import { createFloorPreview, PreviewFailure, type PreviewCode } from './preview';

const PORT = 8787;
const MAX_BODY_BYTES = 18_000_000;

const STATUS: Record<PreviewCode, number> = {
  'missing-image': 400,
  'image-too-large': 400,
  timeout: 504,
  'preview-failed': 502,
};

function writeJson(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  });
  response.end(JSON.stringify(body));
}

function readBody(request: IncomingMessage): Promise<string> {
  return new Promise((resolveBody, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new PreviewFailure('image-too-large'));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf8')));
    request.on('error', () => reject(new PreviewFailure('preview-failed')));
  });
}

function loadKey(): string {
  const filePath = resolve(process.cwd(), '.env');
  let fromFile: Record<string, string> = {};
  try {
    fromFile = parseEnvFile(readFileSync(filePath, 'utf8'));
  } catch {
    fromFile = {};
  }
  return requireOpenAiKey(mergeOpenAiKey(fromFile, process.env.OPENAI_API_KEY));
}

const apiKey = (() => {
  try {
    return loadKey();
  } catch {
    console.error(MISSING_KEY_MESSAGE);
    process.exit(1);
  }
})();

const server = createServer((request, response) => {
  if (request.method === 'OPTIONS') {
    writeJson(response, 204, {});
    return;
  }
  if (request.method !== 'POST' || request.url?.split('?')[0] !== '/api/preview') {
    writeJson(response, STATUS['preview-failed'], { code: 'preview-failed' });
    return;
  }
  readBody(request)
    .then((raw) => {
      const body: unknown = JSON.parse(raw);
      return createFloorPreview(body, { apiKey });
    })
    .then((preview) => {
      writeJson(response, 200, preview);
    })
    .catch((error: unknown) => {
      const code = error instanceof PreviewFailure ? error.code : 'preview-failed';
      if (error instanceof SyntaxError) {
        writeJson(response, STATUS['preview-failed'], { code: 'preview-failed' });
        return;
      }
      writeJson(response, STATUS[code], { code });
    });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Voorbeeldprogramma luistert op poort ${PORT}. De OpenAI-sleutel blijft op deze computer.`);
});
