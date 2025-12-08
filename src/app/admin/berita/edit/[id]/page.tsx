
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
import { ArrowLeft, Loader2, Save, Upload, XCircle } from 'lucide-react';
import Link from 'next/link';
import type { Berita } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { Progress } from '@/components/ui/progress';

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [oldImageUrl, setOldImageUrl] = useState<string | null>(null);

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

  useEffect(() => {
    if (article) {
      const initialValues = {
        judul: article.judul,
        isiBerita: article.isiBerita,
        imageUrl: article.image.imageUrl,
        imageDescription: article.image.description,
      };
      form.reset(initialValues);
      setImagePreview(initialValues.imageUrl);
      setOldImageUrl(initialValues.imageUrl);
    }
  }, [article, form]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
            variant: "destructive",
            title: "File Terlalu Besar",
            description: "Ukuran gambar tidak boleh melebihi 5MB.",
        });
        return;
    }
    
    // Create a local URL for instant preview
    const localPreviewUrl = URL.createObjectURL(file);
    setImagePreview(localPreviewUrl);

    // Start the upload process
    handleImageUpload(file);
  };
  
  const handleImageUpload = (file: File) => {
    const fileExtension = file.name.split('.').pop();
    const storageRef = ref(storage, `berita/${articleId}/gambarUtama_${Date.now()}.${fileExtension}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setIsUploading(true);
    setUploadProgress(0);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      },
      (error) => {
        console.error("Upload error:", error);
        toast({
          variant: 'destructive',
          title: 'Unggah Gagal',
          description: 'Terjadi kesalahan saat mengunggah gambar. Silakan coba lagi.',
        });
        setIsUploading(false);
        setUploadProgress(null);
        setImagePreview(oldImageUrl); // Revert to original image on error
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          form.setValue('imageUrl', downloadURL, { shouldValidate: true });
          setImagePreview(downloadURL); // Update preview with final URL
          toast({
            title: 'Unggah Berhasil',
            description: 'Gambar baru telah berhasil diunggah. Jangan lupa simpan perubahan.',
          });
          setIsUploading(false);
          setUploadProgress(null);
        });
      }
    );
  }

  const deleteOldImage = async (imageUrl: string | null) => {
    if (!imageUrl || !imageUrl.includes('firebasestorage.googleapis.com')) {
      return; // Not a Firebase Storage URL, do nothing
    }
    try {
      const imageRef = ref(storage, imageUrl);
      await deleteObject(imageRef);
    } catch (error: any) {
      // Don't block the UI for this, just log it.
      // It's possible the file doesn't exist or permissions are wrong.
      console.error("Gagal menghapus gambar lama:", error);
      toast({
          variant: 'destructive',
          title: 'Gagal Menghapus Gambar Lama',
          description: 'Gambar lama tidak dapat dihapus, namun berita tetap diperbarui. Anda bisa menghapusnya manual di Firebase Storage.'
      })
    }
  }

  const onSubmit = async (data: BeritaFormValues) => {
    if (!beritaDocRef) return;

    setIsSubmitting(true);
    try {
      const newImageUrl = data.imageUrl;
      // Check if the image was changed
      if (oldImageUrl && newImageUrl !== oldImageUrl) {
        await deleteOldImage(oldImageUrl);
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

  const isBlobPreview = imagePreview?.startsWith('blob:') || false;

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
                name="imageUrl"
                render={() => (
                  <FormItem>
                    <FormLabel>Gambar Utama</FormLabel>
                     <Card className="border-dashed p-4">
                        <div className="space-y-4 text-center">
                            {imagePreview && (
                                <div className="relative w-full max-w-md mx-auto aspect-video rounded-md overflow-hidden border">
                                    {isBlobPreview ? (
                                        <img src={imagePreview} alt="Pratinjau gambar lokal" className="object-cover w-full h-full" />
                                    ) : (
                                        <Image src={imagePreview} alt="Gambar saat ini" fill className="object-cover"/>
                                    )}
                                </div>
                            )}
                            {uploadProgress !== null && (
                                <Progress value={uploadProgress} className="w-full mt-2" />
                            )}
                            <div className="flex justify-center">
                                <Button type="button" asChild variant="outline" disabled={isUploading}>
                                    <label htmlFor="image-upload" className="cursor-pointer">
                                        <Upload className="mr-2 h-4 w-4" />
                                        {isUploading ? `Mengunggah... ${uploadProgress?.toFixed(0)}%` : 'Ubah Foto'}
                                    </label>
                                </Button>
                                <Input 
                                    id="image-upload" 
                                    ref={fileInputRef}
                                    type="file" 
                                    className="hidden" 
                                    onChange={handleFileChange} 
                                    accept="image/png, image/jpeg, image/webp" 
                                    disabled={isUploading}
                                />
                            </div>
                        </div>
                     </Card>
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

    