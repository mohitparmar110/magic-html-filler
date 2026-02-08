
export interface ProcessingResult {
  html: string;
  status: 'idle' | 'processing' | 'success' | 'error';
  errorMessage?: string;
}

export enum Tab {
  Template = 'TEMPLATE',
  Content = 'CONTENT',
  Preview = 'PREVIEW'
}
