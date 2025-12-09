'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const beritaSchema = z.object({
  judul: z.string().min(10, { message: 'Judul berita minimal 10 karakter.' }),
  isi: z.string().min(1, { message: 'Isi berita tidak boleh kosong.' }),
  gambarUrl: z.string().url({ message: 'URL gambar tidak valid. Harap masukkan URL yang benar.' }).min(1, { message: 'URL gambar tidak boleh kosong.' }),
  sumberUrl: z.string().url({ message: 'URL sumber tidak valid.' }).optional().or(z.literal('')),
  kategori: z.string().min(3, { message: 'Kategori minimal 3 karakter.' }),
  penulis: z.string().min(1, { message: 'Nama penulis tidak boleh kosong.' }),
});

type BeritaFormValues = z.infer<typeof beritaSchema>;

const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '');
};

export default function TambahBeritaPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<BeritaFormValues>({
    resolver: zodResolver(beritaSchema),
    defaultValues: {
      judul: '',
      isi: '',
      gambarUrl: '',
      sumberUrl: '',
      kategori: 'Umum',
      penulis: user?.email || '',
    },
    mode: 'onChange',
  });
  
  const imageUrlValue = form.watch('gambarUrl');

  const onSubmit = (data: BeritaFormValues) => {
    if (!firestore || !user) {
        toast({ variant: 'destructive', title: 'Error', description: 'Anda harus login untuk menambahkan berita.' });
        return;
    }
    
    setIsSubmitting(true);

    const beritaCollectionRef = collection(firestore, 'berita');
    
    const newArticle = {
        ...data,
        slug: generateSlug(data.judul),
        dibuatPada: serverTimestamp(),
        diperbaruiPada: serverTimestamp(),
    };

    addDoc(beritaCollectionRef, newArticle)
        .then(() => {
            toast({
                title: 'Berhasil!',
                description: 'Artikel berita baru telah berhasil disimpan.',
            });
            router.push('/admin/berita');
        })
        .catch((error) => {
             const contextualError = new FirestorePermissionError({
                operation: 'create',
                path: beritaCollectionRef.path,
                requestResourceData: newArticle,
            });
            errorEmitter.emit('permission-error', contextualError);
            
            // Still show a toast for user feedback, but without the technical details
            toast({
                variant: 'destructive',
                title: 'Gagal Menyimpan',
                description: 'Terjadi kesalahan saat menyimpan. Pastikan Anda memiliki izin yang benar.',
            });
        })
        .finally(() => {
            setIsSubmitting(false);
        });
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="flex items-center gap-4 mb-8">
            <Button variant="outline" size="icon" asChild>
                <Link href="/admin/berita">
                    <ArrowLeft className="h-4 w-4" />
                </Link>
            </Button>
            <div>
                <h1 className="text-3xl font-headline font-bold">Tambah Berita Baru</h1>
                <p className="text-muted-foreground">Isi formulir di bawah untuk mempublikasikan artikel baru.</p>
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
                      <Input placeholder="Contoh: Perayaan 17 Agustus di Desa" {...field} />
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
                      <Textarea
                        placeholder="Tulis ringkasan atau pengantar berita di sini..."
                        rows={5}
                        {...field}
                      />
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
                      <Input placeholder="https://sumberberita.com/link-artikel" {...field} />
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
                      <Input placeholder="Contoh: Pembangunan, Sosial, Budaya" {...field} />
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
                      <Input placeholder="Nama penulis artikel" {...field} />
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
                      Simpan & Publikasikan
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
