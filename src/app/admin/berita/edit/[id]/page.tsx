'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useFirestore, useDoc, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

const beritaSchema = z.object({
  judul: z.string().min(10, { message: 'Judul berita minimal 10 karakter.' }),
  isi: z.string().min(1, { message: 'Isi berita tidak boleh kosong.' }),
  gambarUrl: z.string().url({ message: 'URL gambar tidak valid.' }).min(1, { message: 'URL gambar tidak boleh kosong.' }),
  sumberUrl: z.string().url({ message: 'URL sumber tidak valid.' }).optional().or(z.literal('')),
  kategori: z.string().min(3, { message: 'Kategori minimal 3 karakter.' }),
  penulis: z.string().min(1, { message: 'Nama penulis tidak boleh kosong.' }),
});

type BeritaFormValues = z.infer<typeof beritaSchema>;

type BeritaDoc = BeritaFormValues & {
  id: string;
  slug: string;
  dibuatPada: any;
  diperbaruiPada: any;
};

const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '');
};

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
                           <Skeleton className="h-10 w-full" />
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
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const articleId = params.id as string;

  const beritaDocRef = useMemoFirebase(() => {
    if (!firestore || !articleId) return null;
    return doc(firestore, 'berita', articleId);
  }, [firestore, articleId]);

  const { data: article, isLoading: isLoadingArticle } = useDoc<BeritaDoc>(beritaDocRef);

  const form = useForm<BeritaFormValues>({
    resolver: zodResolver(beritaSchema),
    defaultValues: {
      judul: '',
      isi: '',
      gambarUrl: '',
      sumberUrl: '',
      kategori: '',
      penulis: '',
    },
    mode: 'onChange',
  });

  const imageUrlValue = form.watch('gambarUrl');

  useEffect(() => {
    if (article) {
      form.reset({
        judul: article.judul,
        isi: article.isi,
        gambarUrl: article.gambarUrl,
        sumberUrl: article.sumberUrl || '',
        kategori: article.kategori,
        penulis: article.penulis,
      });
    }
  }, [article, form]);
  

  const onSubmit = (data: BeritaFormValues) => {
    if (!beritaDocRef) return;

    setIsSubmitting(true);
    
    const updatedArticle: any = {
      ...data,
      diperbaruiPada: serverTimestamp(),
    };

    // Only regenerate slug if the title has changed
    if (article && data.judul !== article.judul) {
      updatedArticle.slug = generateSlug(data.judul);
    }

    updateDoc(beritaDocRef, updatedArticle)
        .then(() => {
            toast({
                title: 'Berhasil!',
                description: 'Artikel berita telah berhasil diperbarui.',
            });
            router.push('/admin/berita');
        })
        .catch((error) => {
            const contextualError = new FirestorePermissionError({
                operation: 'update',
                path: beritaDocRef.path,
                requestResourceData: updatedArticle,
            });
            errorEmitter.emit('permission-error', contextualError);
            
            toast({
                variant: 'destructive',
                title: 'Gagal Memperbarui',
                description: 'Terjadi kesalahan. Pastikan Anda memiliki izin yang benar.',
            });
        })
        .finally(() => {
            setIsSubmitting(false);
        });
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
                name="isi"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Isi Berita (Deskripsi Singkat)</FormLabel>
                    <FormControl>
                      <Textarea rows={5} {...field} disabled={isSubmitting} placeholder="Tulis ringkasan atau pengantar berita di sini..." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="sumberUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL Sumber Berita</FormLabel>
                    <FormControl>
                      <Input placeholder="https://sumberberita.com/link-artikel" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="gambarUrl"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>URL Gambar Utama</FormLabel>
                        <FormControl>
                            <Input placeholder="https://contoh.com/gambar-berita.jpg" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
              />

              {imageUrlValue && (
                <div className="space-y-2">
                    <FormLabel>Pratinjau Gambar</FormLabel>
                    <img src={imageUrlValue} alt="Pratinjau" className="rounded-md border object-cover w-full max-w-sm h-auto bg-muted" />
                </div>
              )}
              
              <FormField
                control={form.control}
                name="kategori"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kategori</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="penulis"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Penulis</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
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
