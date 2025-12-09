
'use client';

import { useCollection, useMemoFirebase, useUser } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { collection, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Trash2, ArrowLeft } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Badge } from '@/components/ui/badge';

type Aspirasi = {
  id: string;
  nama: string;
  pesan: string;
  status: 'baru' | 'dibaca' | 'ditindaklanjuti';
  nik: string;
  telepon: string;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
};

export default function AdminAspirasiPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const { user, isUserLoading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [isUserLoading, user, router]);

    const aspirasiCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'Aspirasi'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: aspirasiItems, isLoading } = useCollection<Aspirasi>(aspirasiCollectionRef);

    const handleDelete = (id: string) => {
        if (!firestore) return;
        const docRef = doc(firestore, 'Aspirasi', id);
        deleteDoc(docRef)
          .then(() => {
            toast({
                title: "Aspirasi Dihapus",
                description: "Aspirasi dari warga telah berhasil dihapus.",
            });
          })
          .catch((error) => {
            toast({
                variant: 'destructive',
                title: "Gagal Menghapus",
                description: "Terjadi kesalahan. Pastikan Anda memiliki izin untuk menghapus.",
            });
          });
    };

    if (isUserLoading || !user) {
        return (
             <div className="container mx-auto px-4 md:px-6 py-12">
                 <Skeleton className="h-10 w-64 mb-8" />
                 <Card>
                    <CardContent className="p-0">
                       <Table>
                         <TableHeader>
                            <TableRow>
                                <TableHead>Tanggal</TableHead>
                                <TableHead>Nama</TableHead>
                                <TableHead>Kontak (NIK/HP)</TableHead>
                                <TableHead>Isi Aspirasi</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                         <TableBody>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                    <TableCell className="text-right">
                                        <Skeleton className="h-8 w-8 ml-auto" />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                       </Table>
                    </CardContent>
                 </Card>
            </div>
        )
    }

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
                <h1 className="text-3xl font-headline font-bold">Kelola Aspirasi Warga</h1>
                <p className="text-muted-foreground">Lihat dan kelola semua aspirasi yang masuk.</p>
            </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Kontak (NIK/HP)</TableHead>
                    <TableHead>Isi Aspirasi</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                     {isLoading && (
                        Array.from({ length: 5 }).map((_, i) => (
                             <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                <TableCell className="text-right">
                                    <Skeleton className="h-8 w-8 ml-auto" />
                                </TableCell>
                            </TableRow>
                        ))
                     )}
                    {!isLoading && aspirasiItems?.map((item) => (
                        <TableRow key={item.id}>
                            <TableCell className='whitespace-nowrap'>
                                {item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleDateString('id-ID', {
                                    day: 'numeric', month: 'short', year: 'numeric'
                                }) : 'N/A'}
                            </TableCell>
                            <TableCell className="font-medium">{item.nama}</TableCell>
                             <TableCell>
                                <div className='text-xs text-muted-foreground'>
                                    <p>NIK: {item.nik || "N/A"}</p>
                                    <p>HP: {item.telepon || "N/A"}</p>
                                </div>
                            </TableCell>
                            <TableCell>
                               <p className='max-w-md'>{item.pesan}</p>
                            </TableCell>
                            <TableCell className="text-right">
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" size="icon">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Anda yakin ingin menghapus?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Tindakan ini tidak bisa dibatalkan. Aspirasi ini akan dihapus secara permanen dari database.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(item.id)}>
                                            Hapus
                                        </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
             {!isLoading && !aspirasiItems?.length && (
                <div className="text-center py-16 text-muted-foreground">
                    Belum ada aspirasi yang masuk.
                </div>
             )}
        </CardContent>
      </Card>
    </div>
  );
}

