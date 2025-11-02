import pdf from 'pdf-parse';

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const data = await pdf(buffer);
  return data.text;
}

export async function extractTextFromDocument(
  buffer: Buffer,
  fileType: string
): Promise<string> {
  if (fileType === 'application/pdf') {
    return extractTextFromPDF(buffer);
  } else if (fileType === 'text/plain') {
    return buffer.toString('utf-8');
  } else {
    throw new Error(`Unsupported file type: ${fileType}`);
  }
}

export function validateFileSize(size: number, maxSizeMB: number = 10): boolean {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return size <= maxSizeBytes;
}

export function validateFileType(type: string): boolean {
  const allowedTypes = ['application/pdf', 'text/plain'];
  return allowedTypes.includes(type);
}
