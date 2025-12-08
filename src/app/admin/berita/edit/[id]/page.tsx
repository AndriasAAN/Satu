'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useFirestore, useDoc, useMemoFirebase, useFirebaseApp } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, deleteObject } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import type { Berita } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { ImageUploader } from '@/components/ImageUploader';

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
  // Gunakan storage dari app untuk memastikan konfigurasi retry diterapkan
  const storage = getStorage(app); 
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  // State untuk menyimpan URL gambar lama saat gambar baru diunggah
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
      form.reset({
        judul: article.judul,
        isiBerita: article.isiBerita,
        imageUrl: article.image.imageUrl,
        imageDescription: article.image.description,
      });
      // Simpan URL gambar awal jika belum ada yang disimpan
      if (!oldImageUrl) {
        setOldImageUrl(article.image.imageUrl);
      }
    }
  }, [article, form, oldImageUrl]);
  
  const deleteOldImage = async (imageUrl: string | null) => {
    // Hanya hapus jika URL valid dan berasal dari Firebase Storage
    if (!imageUrl || !imageUrl.includes('firebasestorage.googleapis.com')) {
      return;
    }
    try {
      const imageRef = ref(storage, imageUrl);
      await deleteObject(imageRef);
      console.log("Gambar lama berhasil dihapus:", imageUrl);
    } catch (error: any) {
      // Tidak apa-apa jika objek tidak ditemukan (mungkin sudah dihapus)
      if (error.code !== 'storage/object-not-found') {
        console.error("Gagal menghapus gambar lama:", error);
        toast({
          variant: "destructive",
          title: "Gagal Menghapus Gambar Lama",
          description: "Gambar baru disimpan, tapi gambar lama gagal dihapus."
        });
      }
    }
  };

  const onSubmit = async (data: BeritaFormValues) => {
    if (!beritaDocRef) return;

    setIsSubmitting(true);
    
    // Cek apakah URL gambar berubah
    const newImageUrl = data.imageUrl;
    const isImageChanged = newImageUrl !== oldImageUrl;

    try {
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

      // Jika gambar berubah, hapus gambar lama SETELAH update Firestore berhasil
      if (isImageChanged) {
        await deleteOldImage(oldImageUrl);
      }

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
                name="imageUrl"
                render={() => (
                    <FormItem>
                        <FormLabel>Gambar Utama</FormLabel>
                        <FormControl>
                            <ImageUploader 
                                // Path di storage, menggunakan articleId untuk mengelompokkan gambar
                                folder={`berita/${articleId}`}
                                onUploadSuccess={(url) => {
                                    // Simpan URL lama sebelum memperbarui form
                                    setOldImageUrl(form.getValues('imageUrl'));
                                    form.setValue('imageUrl', url, { shouldValidate: true });
                                }}
                                onUploading={setIsUploading}
                                // Kirim URL gambar saat ini untuk ditampilkan sebagai pratinjau awal
                                initialImageUrl={form.getValues('imageUrl')}
                            />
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
