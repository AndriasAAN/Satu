
'use client';

import React, { useState } from 'react';
import { useCollection, useMemoFirebase, useUser } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import { collection, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ImageUploader } from '@/components/ImageUploader';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Loader2, PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';

type Galeri = {
  id: string;
  judul: string;
  deskripsi: string;
  urlMedia: string;
  tipeMedia: 'image';
  desaId: string;
  tanggalUnggah: string;
};

function GalleryManagementSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index}>
          <Skeleton className="aspect-video w-full" />
          <CardHeader>
            <Skeleton className="h-5 w-3/4" />
          </CardHeader>
          <CardFooter>
            <Skeleton className="h-9 w-full" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

export default function AdminGaleriPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const desaId = "Batumarta-1";

  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageTitle, setNewImageTitle] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const galeriCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'Desa', desaId, 'Galeri');
  }, [firestore]);

  const { data: galleryItems, isLoading } = useCollection<Galeri>(galeriCollectionRef);

  const handleAddImage = async () => {
    if (!firestore || !user) {
      toast({ variant: 'destructive', title: 'Error', description: 'Anda harus login.' });
      return;
    }
    if (!newImageUrl || !newImageTitle) {
      toast({ variant: 'destructive', title: 'Gagal', description: 'Judul dan gambar tidak boleh kosong.' });
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(galeriCollectionRef!, {
        judul: newImageTitle,
        deskripsi: newImageTitle,
        urlMedia: newImageUrl,
        tipeMedia: 'image',
        desaId: desaId,
        tanggalUnggah: new Date().toISOString(),
        createdAt: serverTimestamp(),
      });
      toast({ title: 'Berhasil', description: 'Gambar baru telah ditambahkan ke galeri.' });
      setNewImageUrl('');
      setNewImageTitle('');
      // Potentially reset the ImageUploader component state if it holds its own state
    } catch (error: any) {
      console.error("Error adding document: ", error);
      toast({ variant: 'destructive', title: 'Gagal Menyimpan', description: 'Terjadi kesalahan saat menyimpan gambar.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'Desa', desaId, 'Galeri', id);
    deleteDoc(docRef); // Non-blocking
    toast({ title: "Gambar Dihapus", description: "Gambar telah berhasil dihapus dari galeri." });
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="flex justify-between items-start mb-8">
            <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                    <Link href="/admin">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-headline font-bold">Kelola Galeri</h1>
                    <p className="text-muted-foreground">Tambah atau hapus foto dari galeri kegiatan desa.</p>
                </div>
            </div>
        </div>

      <Card className="mb-12">
        <CardHeader>
          <CardTitle className='flex items-center gap-2'><PlusCircle className="h-5 w-5"/> Tambah Foto Baru</CardTitle>
          <CardDescription>Unggah gambar baru untuk ditambahkan ke galeri publik.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Judul Foto</label>
            <Input
              value={newImageTitle}
              onChange={(e) => setNewImageTitle(e.target.value)}
              placeholder="Contoh: Penyerahan Bantuan Sosial"
              className="mt-1"
            />
          </div>
          <div>
             <label className="text-sm font-medium">File Gambar</label>
            <ImageUploader
              folder={`galeri`}
              onUploading={setIsUploading}
              onUploadSuccess={(url) => setNewImageUrl(url)}
            />
          </div>
        </CardContent>
        <CardFooter>
            <Button onClick={handleAddImage} disabled={isUploading || isSubmitting || !newImageUrl}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Tambahkan ke Galeri
            </Button>
        </CardFooter>
      </Card>
      
      <h2 className="text-2xl font-headline font-semibold mb-6">Daftar Foto di Galeri</h2>

      {isLoading && <GalleryManagementSkeleton />}

      {!isLoading && galleryItems && galleryItems.length > 0 ? (
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {galleryItems.map((item) => (
            <Card key={item.id} className="group">
              <div className="relative aspect-video">
                <img src={item.urlMedia} alt={item.judul} className="object-cover w-full h-full rounded-t-lg" />
              </div>
              <CardHeader className="p-4">
                <p className="font-medium truncate" title={item.judul}>{item.judul}</p>
              </CardHeader>
              <CardFooter className="p-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                      <Trash2 className="mr-2 h-4 w-4" /> Hapus
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Anda yakin ingin menghapus?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tindakan ini tidak bisa dibatalkan. Gambar akan dihapus secara permanen dari galeri.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Batal</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(item.id)}>Hapus</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
          !isLoading && <p className="text-muted-foreground text-center py-10">Belum ada foto di galeri.</p>
      )}

    </div>
  );
}
