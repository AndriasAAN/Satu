
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useFirestore, useUser } from '@/firebase';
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
import { ImageUploader } from '@/components/ImageUploader';

const beritaSchema = z.object({
  judul: z.string().min(10, { message: 'Judul berita minimal 10 karakter.' }),
  isiBerita: z.string().min(50, { message: 'Isi berita minimal 50 karakter.' }),
  imageUrl: z.string().url({ message: 'URL gambar tidak valid. Silakan unggah gambar terlebih dahulu.' }).min(1, { message: 'Gambar utama tidak boleh kosong.' }),
  imageDescription: z.string().min(1, { message: 'Deskripsi gambar tidak boleh kosong.' }),
});

type BeritaFormValues = z.infer<typeof beritaSchema>;

export default function TambahBeritaPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const desaId = "Batumarta-1";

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
                imageHint: 'village news',
            },
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        await addDoc(beritaCollectionRef, newArticle);
        
        toast({
            title: 'Berhasil!',
            description: 'Artikel berita baru telah berhasil disimpan.',
        });
        
        router.push('/admin/berita');
        router.refresh();

    } catch (error: any) {
        console.error("Error adding document: ", error);
        toast({
            variant: 'destructive',
            title: 'Gagal Menyimpan',
            description: error.message || 'Terjadi kesalahan saat menyimpan berita. Pastikan Anda memiliki izin yang benar.',
        });
    } finally {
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
                render={() => (
                  <FormItem>
                    <FormLabel>Gambar Utama</FormLabel>
                    <FormControl>
                        <ImageUploader
                            onUploadSuccess={(url) => {
                                form.setValue('imageUrl', url, { shouldValidate: true });
                            }}
                            onUploading={setIsUploading}
                            folder={`berita/${form.getValues('judul').substring(0,20) || 'temp'}`}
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
                      <Input placeholder="Contoh: Warga sedang mengikuti lomba balap karung." {...field} />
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

    