import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { summarizeDocument } from '@/lib/claude';
import { extractTextFromDocument, validateFileSize, validateFileType } from '@/utils/document-processor';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file
    if (!validateFileType(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only PDF and TXT files are allowed' },
        { status: 400 }
      );
    }

    const maxSize = session.user.subscription === 'PREMIUM' ? 20 : 10;
    if (!validateFileSize(file.size, maxSize)) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${maxSize}MB` },
        { status: 400 }
      );
    }

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    const fileName = `${Date.now()}-${file.name}`;
    const filePath = join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    // Create document record
    const document = await db.document.create({
      data: {
        userId: session.user.id,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        filePath: `/uploads/${fileName}`,
        status: 'PROCESSING',
      },
    });

    // Process document in background (in production, use a job queue)
    processDocumentAsync(document.id, buffer, file.type, session.user.subscription === 'PREMIUM');

    return NextResponse.json({
      document: {
        id: document.id,
        fileName: document.fileName,
        status: document.status,
      },
    });
  } catch (error) {
    console.error('Document upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload document' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const documents = await db.document.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ documents });
  } catch (error) {
    console.error('Fetch documents error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    );
  }
}

async function processDocumentAsync(
  documentId: string,
  buffer: Buffer,
  fileType: string,
  isPremium: boolean
) {
  try {
    // Extract text
    const text = await extractTextFromDocument(buffer, fileType);

    // Truncate text for free users
    const maxChars = isPremium ? 50000 : 10000;
    const truncatedText = text.substring(0, maxChars);

    // Summarize with Claude
    const summary = await summarizeDocument(truncatedText);

    // Update document
    await db.document.update({
      where: { id: documentId },
      data: {
        summary,
        status: 'COMPLETED',
        processedAt: new Date(),
      },
    });
  } catch (error) {
    console.error('Document processing error:', error);
    await db.document.update({
      where: { id: documentId },
      data: {
        status: 'FAILED',
      },
    });
  }
}
