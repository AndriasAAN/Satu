'use client';

import { useState, useRef } from 'react';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { useFirebaseApp } from '@/firebase';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, XCircle, CheckCircle, Loader2 } from 'lucide-react';
import { getSdks } from '@/firebase/index';

interface ImageUploaderProps {
  onUploadSuccess: (url: string) => void;
  onUploading?: (isUploading: boolean) => void;
  folder: string;
}

export function ImageUploader({ onUploadSuccess, onUploading, folder }: ImageUploaderProps) {
  const app = useFirebaseApp();
  // Correctly initialize storage with retry config by using getSdks
  const { storage } = getSdks(app);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Ukuran file tidak boleh lebih dari 5MB.');
        toast({
          variant: 'destructive',
          title: 'Gagal Memilih File',
          description: 'Ukuran file terlalu besar (maksimal 5MB).',
        });
        return;
      }
      
      setError(null);
      const localPreviewUrl = URL.createObjectURL(file);
      setImagePreview(localPreviewUrl); 
      handleUpload(file);
    }
  };

  const handleUpload = (file: File) => {
    const storageRef = ref(storage, `${folder}/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    onUploading?.(true);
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
          ? 'Anda tidak memiliki izin untuk mengunggah file.'
          : 'Terjadi kesalahan saat mengunggah gambar.';
        
        setError(errorMessage);
        toast({
          variant: 'destructive',
          title: 'Unggah Gagal',
          description: errorMessage,
        });
        setUploadProgress(null);
        onUploading?.(false);
        setImagePreview(null); // Revert preview on error
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          onUploadSuccess(downloadURL);
          setImagePreview(downloadURL); // Update preview to permanent URL
          setUploadProgress(100); // Mark as complete
          onUploading?.(false);
          toast({
            title: 'Unggah Berhasil',
            description: 'Gambar telah berhasil diunggah.',
          });
        });
      }
    );
  };
  
  const clearImage = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setImagePreview(null);
    setUploadProgress(null);
    setError(null);
    onUploadSuccess(''); // Clear the URL in the parent form
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  const isUploading = uploadProgress !== null && uploadProgress < 100;
  const isUploaded = uploadProgress === 100;

  return (
    <div className="space-y-4">
      <div 
        className="relative border-2 border-dashed border-border rounded-lg p-6 text-center w-full cursor-pointer hover:border-primary transition-colors"
        onClick={() => fileInputRef.current?.click()}
      >
        {imagePreview && !isUploading && !isUploaded ? (
           <div className="flex flex-col items-center justify-center space-y-2 text-muted-foreground">
                <Loader2 className="h-12 w-12 animate-spin" />
                 <p className="text-sm font-medium">Menunggu unggahan...</p>
            </div>
        ) : imagePreview && (isUploading || isUploaded) ? (
          <div className="relative group">
            <img 
                src={imagePreview} 
                alt="Pratinjau Gambar" 
                className="rounded-md object-contain max-h-60 w-full" 
            />
             <button
                type="button"
                onClick={clearImage}
                className="absolute -top-3 -right-3 bg-destructive text-destructive-foreground rounded-full p-1 opacity-80 hover:opacity-100 transition-opacity z-10"
                aria-label="Hapus gambar"
                >
                <XCircle className="h-6 w-6" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 text-muted-foreground">
            <UploadCloud className="h-12 w-12" />
            <p className="text-sm">Seret &amp; lepas gambar di sini, atau klik untuk memilih file</p>
            <p className="text-xs">PNG, JPG, WEBP (maks. 5MB)</p>
          </div>
        )}
         <Input
              id="file-upload"
              ref={fileInputRef}
              type="file"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isUploading}
            />
      </div>

      {error && (
        <p className="text-sm text-destructive flex items-center gap-2">
            <XCircle className="h-4 w-4"/> {error}
        </p>
      )}
      
      {isUploading && (
        <div className="space-y-2">
          <Progress value={uploadProgress} />
          <p className="text-sm text-muted-foreground text-center">
            {`Mengunggah... ${uploadProgress?.toFixed(0)}%`}
          </p>
        </div>
      )}

       {isUploaded && !isUploading && (
          <p className="text-sm text-green-600 flex items-center gap-2 justify-center">
            <CheckCircle className="h-4 w-4" /> Unggah berhasil. Gambar siap digunakan.
          </p>
        )}
    </div>
  );
}
