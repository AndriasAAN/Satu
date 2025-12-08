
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
import { Textarea } from '@/components/ui/textarea';
import { ImageUploader } from '@/components/ImageUploader';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Loader2, PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';

type UMKM = {
    id: string;
    namaUMKM: string;
    bidangUsaha: string;
    deskripsiUMKM: string;
    kontak: string;
    alamat: string;
    desaId: string;
    image: {
        imageUrl: string;
        description: string;
        imageHint: string;
    }
}

function UmkmManagementSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index}>
          <Skeleton className="aspect-video w-full" />
          <CardHeader>
            <Skeleton className="h-5 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
           <CardContent>
            <Skeleton className="h-4 w-full mb-2" />
             <Skeleton className="h-4 w-full" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-9 w-full" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

export default function AdminUmkmPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const desaId = "Batumarta-1";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [formState, setFormState] = useState({
      namaUMKM: '',
      bidangUsaha: '',
      deskripsiUMKM: '',
      kontak: '',
      alamat: '',
      imageUrl: '',
      imageDescription: '',
      imageHint: '',
  });

  const umkmCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'Desa', desaId, 'UMKM');
  }, [firestore]);

  const { data: umkmItems, isLoading } = useCollection<UMKM>(umkmCollectionRef);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const {id, value} = e.target;
      setFormState(prev => ({...prev, [id]: value}));
  }

  const handleAddUmkm = async () => {
    if (!firestore || !user) {
      toast({ variant: 'destructive', title: 'Error', description: 'Anda harus login.' });
      return;
    }
    if (!formState.namaUMKM || !formState.imageUrl || !formState.deskripsiUMKM) {
      toast({ variant: 'destructive', title: 'Gagal', description: 'Nama, deskripsi, dan gambar UMKM tidak boleh kosong.' });
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(umkmCollectionRef!, {
        namaUMKM: formState.namaUMKM,
        bidangUsaha: formState.bidangUsaha,
        deskripsiUMKM: formState.deskripsiUMKM,
        kontak: formState.kontak,
        alamat: formState.alamat,
        desaId: desaId,
        image: {
            imageUrl: formState.imageUrl,
            description: formState.imageDescription || formState.namaUMKM,
            imageHint: formState.imageHint || 'local business'
        },
        createdAt: serverTimestamp(),
      });
      toast({ title: 'Berhasil', description: 'UMKM baru telah ditambahkan.' });
      // Reset form
      setFormState({
        namaUMKM: '', bidangUsaha: '', deskripsiUMKM: '', kontak: '', alamat: '', imageUrl: '', imageDescription: '', imageHint: ''
      });

    } catch (error: any) {
      console.error("Error adding document: ", error);
      toast({ variant: 'destructive', title: 'Gagal Menyimpan', description: 'Terjadi kesalahan saat menyimpan data UMKM.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'Desa', desaId, 'UMKM', id);
    deleteDoc(docRef); // Non-blocking
    toast({ title: "UMKM Dihapus", description: "Data UMKM telah berhasil dihapus." });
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
                    <h1 className="text-3xl font-headline font-bold">Kelola UMKM</h1>
                    <p className="text-muted-foreground">Tambah atau hapus data UMKM desa.</p>
                </div>
            </div>
        </div>

      <Card className="mb-12">
        <CardHeader>
          <CardTitle className='flex items-center gap-2'><PlusCircle className="h-5 w-5"/> Tambah UMKM Baru</CardTitle>
          <CardDescription>Isi detail UMKM untuk ditambahkan ke direktori.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
              <div>
                  <label htmlFor="namaUMKM" className="text-sm font-medium">Nama UMKM</label>
                  <Input id="namaUMKM" value={formState.namaUMKM} onChange={handleInputChange} placeholder="Contoh: Keripik Singkong Makmur" className="mt-1" />
              </div>
              <div>
                  <label htmlFor="bidangUsaha" className="text-sm font-medium">Bidang Usaha</label>
                  <Input id="bidangUsaha" value={formState.bidangUsaha} onChange={handleInputChange} placeholder="Contoh: Kuliner" className="mt-1" />
              </div>
               <div>
                  <label htmlFor="kontak" className="text-sm font-medium">Kontak (No. HP)</label>
                  <Input id="kontak" value={formState.kontak} onChange={handleInputChange} placeholder="Contoh: 08123456789" className="mt-1" />
              </div>
              <div>
                  <label htmlFor="deskripsiUMKM" className="text-sm font-medium">Deskripsi Singkat</label>
                  <Textarea id="deskripsiUMKM" value={formState.deskripsiUMKM} onChange={handleInputChange} placeholder="Jelaskan secara singkat tentang UMKM ini..." className="mt-1" />
              </div>
          </div>
          <div className="space-y-4">
            <div>
                <label className="text-sm font-medium">Foto Produk/Usaha</label>
                <ImageUploader
                folder={`umkm`}
                onUploading={setIsUploading}
                onUploadSuccess={(url) => setFormState(prev => ({...prev, imageUrl: url}))}
                />
            </div>
             <div>
                  <label htmlFor="imageDescription" className="text-sm font-medium">Deskripsi Foto</label>
                  <Input id="imageDescription" value={formState.imageDescription} onChange={handleInputChange} placeholder="Contoh: Produk keripik singkong dalam kemasan." className="mt-1" />
              </div>
               <div>
                  <label htmlFor="imageHint" className="text-sm font-medium">Petunjuk AI untuk Foto</label>
                  <Input id="imageHint" value={formState.imageHint} onChange={handleInputChange} placeholder="Contoh: food product" className="mt-1" />
              </div>
          </div>
        </CardContent>
        <CardFooter>
            <Button onClick={handleAddUmkm} disabled={isUploading || isSubmitting || !formState.imageUrl}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Tambahkan UMKM
            </Button>
        </CardFooter>
      </Card>
      
      <h2 className="text-2xl font-headline font-semibold mb-6">Daftar UMKM Terdaftar</h2>

      {isLoading && <UmkmManagementSkeleton />}

      {!isLoading && umkmItems && umkmItems.length > 0 ? (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {umkmItems.map((item) => (
            <Card key={item.id} className="group flex flex-col">
              <div className="relative aspect-video">
                <img src={item.image.imageUrl} alt={item.image.description} className="object-cover w-full h-full rounded-t-lg" />
              </div>
              <CardHeader>
                <CardTitle className="font-headline">{item.namaUMKM}</CardTitle>
                 <CardDescription>{item.bidangUsaha}</CardDescription>
              </CardHeader>
               <CardContent className="flex-grow">
                 <p className="text-sm text-muted-foreground">{item.deskripsiUMKM}</p>
              </CardContent>
              <CardFooter>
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
                        Tindakan ini tidak bisa dibatalkan. Data UMKM akan dihapus secara permanen.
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
          !isLoading && <p className="text-muted-foreground text-center py-10">Belum ada data UMKM.</p>
      )}

    </div>
  );
}
