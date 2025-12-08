
'use client';

import { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useFirestore, useDoc, useMemoFirebase, useFirebaseApp } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Save, UploadCloud } from 'lucide-react';
import Link from 'next/link';
import type { Berita } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Label } from "@/components/ui/label"

const beritaSchema = z.object({
  judul: z.string().min(10, { message: 'Judul berita minimal 10 karakter.' }),
  isiBerita: z.string().min(50, { message: 'Isi berita minimal 50 karakter.' }),
  imageUrl: z.string().url({ message: 'URL gambar tidak valid.' }).min(1, { message: 'Gambar utama tidak boleh kosong.' }),
  imageDescription: z.string().min(1, { message: 'Deskripsi gambar tidak boleh kosong.' }),
});

type BeritaFormValues = z.infer<typeof beritaSchema>;

function EditBeritaSkeleton() {
    return (
        <div className="container mx-auto px-4 md:px-6 py-12">
            <div className="flex items-center gap-4 mb-8">
                <Skeleton className="h-10 w-10" />
                <div>
                    <Skeleton className="h-8 w-64 mb-2" />
                    <Skeleton className="h-5 w-80" />
                </div>
            </div>
            <Card>
                <CardContent className="p-6">
                    <div className="space-y-8">
                        <div className="space-y-2">
                           <Skeleton className="h-5 w-24" />
                           <Skeleton className="h-10 w-full" />
                        </div>
                         <div className="space-y-2">
                           <Skeleton className="h-5 w-24" />
                           <Skeleton className="h-24 w-full" />
                        </div>
                         <div className="space-y-2">
                           <Skeleton className="h-5 w-24" />
                           <Skeleton className="h-40 w-full" />
                        </div>
                         <div className="space-y-2">
                           <Skeleton className="h-5 w-24" />
                           <Skeleton className="h-10 w-full" />
                        </div>
                         <div className="flex justify-end">
                            <Skeleton className="h-10 w-36" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default function EditBeritaPage() {
  const router = useRouter();
  const params = useParams();
  const firestore = useFirestore();
  const app = useFirebaseApp();
  const storage = getStorage(app);
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string | null>(null); // For local blob preview
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const desaId = "Batumarta-1";
  const articleId = params.id as string;

  const beritaDocRef = useMemoFirebase(() => {
    if (!firestore || !articleId) return null;
    return doc(firestore, 'Desa', desaId, 'Berita', articleId);
  }, [firestore, articleId]);

  const { data: article, isLoading: isLoadingArticle } = useDoc<Berita>(beritaDocRef);

  const form = useForm<BeritaFormValues>({
    resolver: zodResolver(beritaSchema),
    defaultValues: {
      judul: '',
      isiBerita: '',
      imageUrl: '',
      imageDescription: '',
    },
    mode: 'onChange',
  });
  
  const currentImageUrl = form.watch('imageUrl');

  useEffect(() => {
    if (article) {
      form.reset({
        judul: article.judul,
        isiBerita: article.isiBerita,
        imageUrl: article.image.imageUrl,
        imageDescription: article.image.description,
      });
    }
  }, [article, form]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setError('Ukuran file tidak boleh lebih dari 5MB.');
      return;
    }
    setError(null);
    setNewImageFile(file);
    setNewImagePreview(URL.createObjectURL(file));
  };
  
  const handleUpload = async () => {
    if (!newImageFile) return;

    setIsUploading(true);
    setUploadProgress(0);

    const storageRef = ref(storage, `berita/${articleId}/gambarUtama_${Date.now()}`);
    const uploadTask = uploadBytesResumable(storageRef, newImageFile);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      },
      (uploadError) => {
        console.error("Upload error:", uploadError);
        setError('Gagal mengunggah gambar. Silakan coba lagi.');
        setIsUploading(false);
        setUploadProgress(null);
        setNewImagePreview(null);
        setNewImageFile(null);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          form.setValue('imageUrl', downloadURL, { shouldValidate: true });
          setNewImagePreview(null);
          setNewImageFile(null);
          setIsUploading(false);
          setUploadProgress(null);
          toast({
            title: 'Berhasil!',
            description: 'Gambar baru telah diunggah. Jangan lupa simpan perubahan.',
          });
        });
      }
    );
  };

  const deleteOldImage = async (imageUrl: string | null) => {
    if (!imageUrl || !imageUrl.includes('firebasestorage.googleapis.com')) {
      return;
    }
    try {
      const imageRef = ref(storage, imageUrl);
      await deleteObject(imageRef);
    } catch (error: any) {
      if (error.code !== 'storage/object-not-found') {
        console.error("Gagal menghapus gambar lama:", error);
      }
    }
  };

  const onSubmit = async (data: BeritaFormValues) => {
    if (!beritaDocRef) return;

    setIsSubmitting(true);
    const originalImageUrl = article?.image.imageUrl;
    const newImageUrl = data.imageUrl;

    try {
      // If the image URL has changed, it means a new image was uploaded and set.
      if (newImageUrl !== originalImageUrl) {
        await deleteOldImage(originalImageUrl || null);
      }

      const updatedArticle = {
        judul: data.judul,
        isiBerita: data.isiBerita,
        image: {
          imageUrl: newImageUrl,
          description: data.imageDescription,
          imageHint: article?.image.imageHint || 'village news',
        },
        updatedAt: serverTimestamp(),
      };

      await updateDoc(beritaDocRef, updatedArticle);

      toast({
        title: 'Berhasil!',
        description: 'Artikel berita telah berhasil diperbarui.',
      });
      router.push('/admin/berita');
      router.refresh();

    } catch (error: any) {
      console.error("Error updating document: ", error);
      toast({
        variant: 'destructive',
        title: 'Gagal Memperbarui',
        description: error.message || 'Terjadi kesalahan saat memperbarui berita.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isLoadingArticle) {
      return <EditBeritaSkeleton />;
  }

  if (!article && !isLoadingArticle) {
      return (
           <div className="container mx-auto px-4 md:px-6 py-12 text-center">
              <h1 className="text-2xl font-bold">Artikel Tidak Ditemukan</h1>
              <p className="text-muted-foreground mt-2">Artikel yang Anda cari tidak ada atau telah dihapus.</p>
               <Button asChild className="mt-6">
                    <Link href="/admin/berita">Kembali ke Daftar Berita</Link>
                </Button>
           </div>
      )
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/berita">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-headline font-bold">Edit Berita</h1>
          <p className="text-muted-foreground">Perbarui detail artikel di bawah ini.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="judul"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Judul Berita</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isiBerita"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Isi Berita</FormLabel>
                    <FormControl>
                      <Textarea rows={10} {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="imageDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deskripsi Gambar</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Image Upload Section */}
              <div className="space-y-4 rounded-lg border p-4">
                  <FormLabel className="text-base font-semibold">Gambar Utama</FormLabel>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    
                    <div className='space-y-2'>
                        <p className="text-sm font-medium">Gambar Saat Ini:</p>
                        {currentImageUrl ? (
                            <img src={currentImageUrl} alt="Gambar utama saat ini" className="rounded-md object-cover w-full aspect-video border" />
                        ) : (
                            <div className="aspect-video w-full flex items-center justify-center bg-muted rounded-md">
                                <p className="text-muted-foreground text-sm">Tidak ada gambar.</p>
                            </div>
                        )}
                    </div>
                    
                    <div className='space-y-4'>
                        <div>
                           <Label htmlFor='file-upload' className="text-sm font-medium">Pilih Foto Baru untuk Diunggah:</Label>
                           <Input
                              id="file-upload"
                              ref={fileInputRef}
                              type="file"
                              accept="image/png, image/jpeg, image/webp"
                              onChange={handleFileChange}
                              disabled={isUploading || isSubmitting}
                              className="mt-2"
                            />
                        </div>

                        {newImagePreview && (
                            <div className='space-y-2'>
                                <p className="text-sm font-medium">Pratinjau Baru:</p>
                                <img src={newImagePreview} alt="Pratinjau gambar baru" className="rounded-md object-cover w-full aspect-video border" />
                                <Button type="button" onClick={handleUpload} disabled={isUploading || isSubmitting} className="w-full">
                                    {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Mengunggah...</> : <><UploadCloud className="mr-2 h-4 w-4" /> Unggah & Ganti Gambar</>}
                                </Button>
                            </div>
                        )}
                        
                        {isUploading && uploadProgress !== null && (
                            <div className="space-y-2">
                                <Progress value={uploadProgress} />
                                <p className="text-sm text-muted-foreground text-center">
                                    Mengunggah... {uploadProgress.toFixed(0)}%
                                </p>
                            </div>
                        )}
                        {error && <p className="text-sm text-destructive">{error}</p>}
                    </div>

                  </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting || isUploading}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Simpan Perubahan
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
