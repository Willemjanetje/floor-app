export type AppErrorCode =
  | 'offline'
  | 'camera-denied'
  | 'library-denied'
  | 'missing-image'
  | 'image-too-large'
  | 'timeout'
  | 'preview-failed'
  | 'catalog-failed'
  | 'product-unavailable'
  | 'invalid-product';

const MESSAGES: Record<AppErrorCode, string> = {
  offline: 'Er is geen internetverbinding. Demoproducten blijven wel beschikbaar.',
  'camera-denied':
    'De camera is niet toegestaan. Je kunt dit later aanzetten in de instellingen van je telefoon, of een foto uit je galerij kiezen.',
  'library-denied':
    'De galerij is niet toegestaan. Je kunt dit later aanzetten in de instellingen van je telefoon, of een nieuwe foto maken.',
  'missing-image': 'Er is geen kamerfoto gekozen. Maak of kies eerst een foto.',
  'image-too-large': 'Deze foto is te groot. Kies een foto kleiner dan 12 MB.',
  timeout: 'Het voorbeeld duurde te lang. Probeer het opnieuw.',
  'preview-failed': 'Het voorbeeld kon niet worden gemaakt. Probeer het opnieuw.',
  'catalog-failed': 'De producten konden niet worden geladen. Probeer het opnieuw.',
  'product-unavailable': 'Dit demoproduct is niet meer beschikbaar.',
  'invalid-product': 'Dit product kon niet worden gelezen.',
};

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode) {
    super(MESSAGES[code]);
    this.name = 'AppError';
    this.code = code;
  }
}

export function toUserMessage(error: unknown): string {
  if (error instanceof AppError) {
    return error.message;
  }
  return 'Er ging iets mis. Probeer het opnieuw.';
}
