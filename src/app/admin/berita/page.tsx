
'use client';

import { useCollection, useMemoFirebase } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { collection, deleteDoc, doc } from 'firebase/firestore';
import type { Berita } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { PlusCircle, Edit, Trash2, ArrowLeft } from 'lucide-react';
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
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import React from 'react';


export default function AdminBeritaPage() {
    const firestore = useFirestore();
    const desaId = "Batumarta-1";
    const { toast } = useToast();

    const beritaCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'Desa', desaId, 'Berita');
    }, [firestore]);

    const { data: newsArticles, isLoading } = useCollection<Berita>(beritaCollectionRef);

    const handleDelete = (articleId: string) => {
        if (!firestore) return;
        const docRef = doc(firestore, 'Desa', desaId, 'Berita', articleId);
        
        deleteDocumentNonBlocking(docRef);

        toast({
            title: "Berita Dihapus",
            description: "Artikel berita telah berhasil dihapus.",
        });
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
                <h1 className="text-3xl font-headline font-bold">Kelola Berita</h1>
                <p className="text-muted-foreground">Tambah, edit, atau hapus artikel berita desa.</p>
            </div>
        </div>
        <Button asChild>
            <Link href="/admin/berita/baru">
                <PlusCircle className="mr-2 h-4 w-4" />
                Tambah Berita Baru
            </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
             <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Gambar</TableHead>
                    <TableHead>Judul Berita</TableHead>
                    <TableHead>Tanggal Publikasi</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                     {isLoading && (
                        Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-16 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                <TableCell className="text-right">
                                    <div className="flex gap-2 justify-end">
                                        <Skeleton className="h-8 w-8" />
                                        <Skeleton className="h-8 w-8" />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                     )}
                    {!isLoading && newsArticles?.map((article) => (
                        <TableRow key={article.id}>
                             <TableCell>
                                <img 
                                    src={article.image.imageUrl} 
                                    alt={article.image.description} 
                                    className="h-16 w-24 object-cover rounded-md"
                                />
                            </TableCell>
                            <TableCell className="font-medium">{article.judul}</TableCell>
                            <TableCell>
                                {new Date(article.tanggalPublish).toLocaleDateString('id-ID', {
                                    day: 'numeric', month: 'long', year: 'numeric'
                                })}
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex gap-2 justify-end">
                                    <Button variant="outline" size="icon" asChild>
                                        <Link href={`/admin/berita/edit/${article.id}`}>
                                            <Edit className="h-4 w-4" />
                                        </Link>
                                    </Button>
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
                                                Tindakan ini tidak bisa dibatalkan. Artikel berita akan dihapus secara permanen.
                                            </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                            <AlertDialogCancel>Batal</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDelete(article.id)}>
                                                Hapus
                                            </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
             {!isLoading && !newsArticles?.length && (
                <div className="text-center py-16 text-muted-foreground">
                    Belum ada berita.
                </div>
             )}
        </CardContent>
      </Card>
    </div>
  );
}
