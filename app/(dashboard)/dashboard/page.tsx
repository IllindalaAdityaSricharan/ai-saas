'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Upload, LogOut, Crown, Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { useToast } from '@/hooks/use-toast';

interface Document {
  id: string;
  fileName: string;
  fileSize: number;
  status: string;
  summary?: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchDocuments();
    }
  }, [status]);

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents');
      const data = await response.json();
      setDocuments(data.documents || []);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/documents', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          title: 'Error',
          description: data.error || 'Failed to upload document',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Success',
        description: 'Document uploaded successfully. Processing...',
      });

      // Refresh documents list
      fetchDocuments();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to upload document',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    disabled: isUploading,
  });

  const handleUpgrade = async () => {
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to start subscription process',
        variant: 'destructive',
      });
    }
  };

  const viewDocument = async (docId: string) => {
    try {
      const response = await fetch(`/api/documents/${docId}`);
      const data = await response.json();
      setSelectedDoc(data.document);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load document',
        variant: 'destructive',
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'FAILED':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'PROCESSING':
      case 'PENDING':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return null;
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const isPremium = session.user?.subscription === 'PREMIUM';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <FileText className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold">DocuMind</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              {isPremium && <Crown className="h-5 w-5 text-yellow-500" />}
              <span className="text-sm">{session.user?.email}</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => signOut()}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Upload & Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Subscription Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {isPremium ? (
                    <>
                      <Crown className="h-5 w-5 text-yellow-500" />
                      Premium Plan
                    </>
                  ) : (
                    'Free Plan'
                  )}
                </CardTitle>
                <CardDescription>
                  {isPremium
                    ? 'You have access to all premium features'
                    : 'Upgrade for more features'}
                </CardDescription>
              </CardHeader>
              {!isPremium && (
                <CardContent>
                  <Button onClick={handleUpgrade} className="w-full">
                    <Crown className="h-4 w-4 mr-2" />
                    Upgrade to Premium
                  </Button>
                </CardContent>
              )}
            </Card>

            {/* Upload Card */}
            <Card>
              <CardHeader>
                <CardTitle>Upload Document</CardTitle>
                <CardDescription>
                  Upload a PDF or TXT file to summarize
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragActive
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 hover:border-blue-600'
                  } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <input {...getInputProps()} />
                  {isUploading ? (
                    <Loader2 className="h-12 w-12 mx-auto text-blue-600 animate-spin" />
                  ) : (
                    <Upload className="h-12 w-12 mx-auto text-gray-400" />
                  )}
                  <p className="mt-2 text-sm text-gray-600">
                    {isUploading
                      ? 'Uploading...'
                      : isDragActive
                      ? 'Drop the file here'
                      : 'Drag & drop or click to select'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    PDF, TXT (max {isPremium ? '20MB' : '10MB'})
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Documents List & Preview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Documents List */}
            <Card>
              <CardHeader>
                <CardTitle>Your Documents</CardTitle>
                <CardDescription>
                  {documents.length} document{documents.length !== 1 ? 's' : ''} processed
                </CardDescription>
              </CardHeader>
              <CardContent>
                {documents.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No documents yet. Upload your first document to get started!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                        onClick={() => viewDocument(doc.id)}
                      >
                        <div className="flex items-center space-x-3">
                          <FileText className="h-5 w-5 text-blue-600" />
                          <div>
                            <p className="font-medium">{doc.fileName}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(doc.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(doc.status)}
                          <span className="text-sm text-gray-600">{doc.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Document Preview */}
            {selectedDoc && (
              <Card>
                <CardHeader>
                  <CardTitle>{selectedDoc.fileName}</CardTitle>
                  <CardDescription>AI-Generated Summary</CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedDoc.status === 'COMPLETED' && selectedDoc.summary ? (
                    <div className="prose max-w-none">
                      <p className="whitespace-pre-wrap">{selectedDoc.summary}</p>
                    </div>
                  ) : selectedDoc.status === 'FAILED' ? (
                    <div className="text-red-600">
                      Failed to process this document. Please try again.
                    </div>
                  ) : (
                    <div className="flex items-center justify-center py-8 text-gray-500">
                      <Loader2 className="h-6 w-6 animate-spin mr-2" />
                      Processing document...
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
