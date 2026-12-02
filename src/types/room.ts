export type SavedVisualization = {
  id: string;
  productId: string;
  tint: string;
  createdAt: string;
};

export type SavedRoom = {
  id: string;
  name: string;
  imageUri: string;
  /** Path in Supabase Storage, after the photo has been uploaded. */
  imagePath?: string;
  /** Secret token for a read-only share link. */
  shareToken?: string;
  createdAt: string;
  visualizations: SavedVisualization[];
};

export type PreviewRequest = {
  roomImageUri: string;
  productId: string;
  productName: string;
  color: string;
  details?: string;
};

export type PreviewResult = {
  id: string;
  roomImageUri: string;
  productId: string;
  tint: string;
  previewImageUri?: string;
  isDemo: boolean;
  createdAt: string;
};

export type RealPreviewChoice = 'unset' | 'allow' | 'demo';
