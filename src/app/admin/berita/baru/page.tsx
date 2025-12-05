
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useState } from 'react';

const beritaSchema = z.object({
  judul: z.string().min(10, { message: 'Judul berita minimal 10 karakter.' }),
  isiBerita: z.string().min(50, { message: 'Isi berita minimal 50 karakter.' }),
  imageUrl: z.string().url({ message: 'URL gambar tidak valid.' }),
  imageDescription: z.string().min(1, { message: 'Deskripsi gambar tidak boleh kosong.' }),
  imageHint: z.string().min(1, { message: 'Petunjuk gambar tidak boleh kosong.' }),
});

type BeritaFormValues = z.infer<typeof beritaSchema>;

export default function TambahBeritaPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const desaId = "Batumarta-1";

  const form = useForm<BeritaFormValues>({
    resolver: zodResolver(beritaSchema),
    defaultValues: {
      judul: '',
      isiBerita: '',
      imageUrl: '',
      imageDescription: '',
      imageHint: '',
    },
  });

  const onSubmit = async (data: BeritaFormValues) => {
    if (!firestore || !user) {
        toast({ variant: 'destructive', title: 'Error', description: 'Anda harus login untuk menambahkan berita.' });
        return;
    }
    
    setIsSubmitting(true);

    try {
        const beritaCollectionRef = collection(firestore, 'Desa', desaId, 'Berita');
        const newArticle = {
            judul: data.judul,
            isiBerita: data.isiBerita,
            tanggalPublish: new Date().toISOString(),
            penulis: user.email || 'Admin Desa',
            desaId: desaId,
            image: {
                imageUrl: data.imageUrl,
                description: data.imageDescription,
                imageHint: data.imageHint,
            },
        };

        // Use non-blocking add
        addDocumentNonBlocking(beritaCollectionRef, newArticle);
        
        toast({
            title: 'Berhasil!',
            description: 'Artikel berita baru telah berhasil disimpan.',
        });
        
        // Redirect to admin news page
        router.push('/admin/berita');
        router.refresh(); // To see the new data

    } catch (error) {
        console.error("Error adding document: ", error);
        toast({
            variant: 'destructive',
            title: 'Gagal Menyimpan',
            description: 'Terjadi kesalahan saat menyimpan berita. Silakan coba lagi.',
        });
        setIsSubmitting(false);
    }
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
                      <Input placeholder="Contoh: Perayaan 17 Agustus di Desa Batumarta 1" {...field} />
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
                      <Textarea
                        placeholder="Tulis isi lengkap artikel berita di sini..."
                        rows={10}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL Gambar Utama</FormLabel>
                    <FormControl>
                      <Input placeholder="https://example.com/gambar.jpg" {...field} />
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
                      <Input placeholder="Contoh: Warga sedang mengikuti lomba balap karung." {...field} />
                    </FormControl>
                     <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="imageHint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Petunjuk Gambar (untuk AI)</FormLabel>
                    <FormControl>
                      <Input placeholder="Contoh: village festival" {...field} />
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
