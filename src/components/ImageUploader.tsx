
'use client';

import { useState, useEffect } from 'react';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { useFirebaseApp } from '@/firebase';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { UploadCloud, XCircle, CheckCircle } from 'lucide-react';

interface ImageUploaderProps {
  onUploadSuccess: (url: string) => void;
  folder: string;
  initialUrl?: string;
}

export function ImageUploader({ onUploadSuccess, folder, initialUrl }: ImageUploaderProps) {
  const app = useFirebaseApp();
  const storage = getStorage(app);
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(initialUrl || null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (initialUrl) {
      setImageUrl(initialUrl);
    }
  }, [initialUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Ukuran file tidak boleh lebih dari 5MB.');
        toast({
          variant: 'destructive',
          title: 'Gagal Memilih File',
          description: 'Ukuran file terlalu besar (maksimal 5MB).',
        });
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setImageUrl(URL.createObjectURL(selectedFile)); // Show local preview
      onUploadSuccess(''); // Clear previous URL if a new file is selected
      setError(null);
    }
  };

  const handleUpload = () => {
    if (!file) {
      setError('Silakan pilih file terlebih dahulu.');
      return;
    }

    const storageRef = ref(storage, `${folder}/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setIsUploading(true);
    setUploadProgress(0);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      },
      (uploadError) => {
        console.error("Upload error:", uploadError);
        const errorMessage = uploadError.code === 'storage/unauthorized'
          ? 'Anda tidak memiliki izin untuk mengunggah file. Pastikan aturan keamanan Storage sudah benar.'
          : 'Terjadi kesalahan saat mengunggah gambar.';
        
        setError(errorMessage);
        toast({
          variant: 'destructive',
          title: 'Unggah Gagal',
          description: errorMessage,
        });
        setUploadProgress(null);
        setIsUploading(false);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          setImageUrl(downloadURL);
          onUploadSuccess(downloadURL);
          setUploadProgress(null);
          setIsUploading(false);
          setFile(null); // Clear the file after successful upload
          toast({
            title: 'Unggah Berhasil',
            description: 'Gambar telah berhasil diunggah dan disimpan.',
          });
        });
      }
    );
  };

  const isUploaded = !!imageUrl && !file && !isUploading;

  return (
    <div className="space-y-4">
      <div className="relative border-2 border-dashed border-border rounded-lg p-6 text-center w-full">
        {imageUrl ? (
          <div className="relative group">
            <Image
              src={imageUrl}
              alt="Pratinjau Gambar"
              width={500}
              height={300}
              className="rounded-md object-contain max-h-60 w-full"
            />
            <button
              type="button"
              onClick={() => {
                setImageUrl(null);
                setFile(null);
                onUploadSuccess(''); // Clear the URL
              }}
              className="absolute -top-3 -right-3 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Hapus gambar"
            >
              <XCircle className="h-6 w-6" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 text-muted-foreground">
            <UploadCloud className="h-12 w-12" />
            <p className="text-sm">Seret & lepas gambar di sini, atau klik untuk memilih file</p>
            <p className="text-xs">PNG, JPG, WEBP (maks. 5MB)</p>
            <Input
              id="file-upload"
              type="file"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isUploading}
            />
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-destructive flex items-center gap-2">
            <XCircle className="h-4 w-4"/> {error}
        </p>
      )}

      {file && !isUploading && (
        <Button onClick={handleUpload} type="button" className="w-full">
          Unggah Gambar yang Dipilih
        </Button>
      )}
      
      {isUploading && uploadProgress !== null && (
        <div className="space-y-2">
          <Progress value={uploadProgress} />
          <p className="text-sm text-muted-foreground text-center">
            {uploadProgress < 100 ? `Mengunggah... ${uploadProgress.toFixed(0)}%` : 'Menyelesaikan...'}
          </p>
        </div>
      )}

       {isUploaded && (
          <p className="text-sm text-green-600 flex items-center gap-2 justify-center">
            <CheckCircle className="h-4 w-4" /> Gambar siap digunakan.
          </p>
        )}
    </div>
  );
}
