
'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useFirestore, useDoc, useMemoFirebase, useFirebaseApp } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Save, UploadCloud, XCircle, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import type { Berita } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import Image from 'next/image';

const beritaSchema = z.object({
  judul: z.string().min(10, { message: 'Judul berita minimal 10 karakter.' }),
  isiBerita: z.string().min(50, { message: 'Isi berita minimal 50 karakter.' }),
  imageUrl: z.string().url({ message: 'URL gambar tidak valid.' }),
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

function ImageUploader({ onFileSelect }: { onFileSelect: (file: File) => void }) {
  return (
    <div className="relative border-2 border-dashed border-border rounded-lg p-6 text-center w-full hover:border-primary transition-colors">
      <div className="flex flex-col items-center justify-center space-y-2 text-muted-foreground">
        <UploadCloud className="h-12 w-12" />
        <p className="text-sm">Seret & lepas gambar baru di sini, atau klik untuk mengganti</p>
        <p className="text-xs">PNG, JPG, WEBP (maks. 5MB)</p>
        <Input
          id="file-upload"
          type="file"
          accept="image/png, image/jpeg, image/webp"
          onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
    </div>
  );
}


export default function EditBeritaPage() {
  const router = useRouter();
  const params = useParams();
  const firestore = useFirestore();
  const app = useFirebaseApp();
  const storage = getStorage(app);
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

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
  });

  useEffect(() => {
    if (article) {
      form.reset({
        judul: article.judul,
        isiBerita: article.isiBerita,
        imageUrl: article.image.imageUrl,
        imageDescription: article.image.description,
      });
      setImagePreview(article.image.imageUrl);
    }
  }, [article, form]);

  const handleFileSelectAndUpload = (file: File) => {
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast({
        variant: 'destructive',
        title: 'Gagal Memilih File',
        description: 'Ukuran file terlalu besar (maksimal 5MB).',
      });
      return;
    }

    setImagePreview(URL.createObjectURL(file)); // Show local preview immediately

    const storageRef = ref(storage, `berita/${articleId}/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setUploadProgress(0);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      },
      (uploadError) => {
        console.error("Upload error:", uploadError);
        toast({
          variant: 'destructive',
          title: 'Unggah Gagal',
          description: 'Terjadi kesalahan saat mengunggah gambar. Periksa koneksi dan izin Anda.',
        });
        setUploadProgress(null);
        setImagePreview(article?.image.imageUrl || null); // Revert to original image on error
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          form.setValue('imageUrl', downloadURL, { shouldValidate: true });
          setUploadProgress(null);
          toast({
            title: 'Unggah Berhasil',
            description: 'Gambar baru telah siap. Jangan lupa simpan perubahan.',
          });
        });
      }
    );
  };


  const onSubmit = async (data: BeritaFormValues) => {
    if (!beritaDocRef) return;

    setIsSubmitting(true);
    try {
      const updatedArticle = {
        judul: data.judul,
        isiBerita: data.isiBerita,
        image: {
          imageUrl: data.imageUrl,
          description: data.imageDescription,
          imageHint: article?.image.imageHint || 'village news',
        },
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
                      <Input {...field} />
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
                      <Textarea rows={10} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
               <div className="space-y-2">
                <FormLabel>Gambar Utama</FormLabel>
                {imagePreview && (
                  <div className="relative w-full max-w-md mx-auto aspect-video rounded-md overflow-hidden border">
                    <Image src={imagePreview} alt="Pratinjau gambar" fill className="object-cover"/>
                  </div>
                )}
                {uploadProgress !== null && (
                   <div className="space-y-2 pt-2">
                     <Progress value={uploadProgress} />
                     <p className="text-sm text-muted-foreground text-center">
                       {uploadProgress < 100 ? `Mengunggah... ${uploadProgress.toFixed(0)}%` : 'Menyelesaikan...'}
                     </p>
                   </div>
                )}
                <FormControl>
                   <ImageUploader onFileSelect={handleFileSelectAndUpload} />
                </FormControl>
                 <FormMessage>{form.formState.errors.imageUrl?.message}</FormMessage>
              </div>


              <FormField
                control={form.control}
                name="imageDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deskripsi Gambar</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting || uploadProgress !== null}>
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
