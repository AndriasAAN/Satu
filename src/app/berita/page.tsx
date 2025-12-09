'use client';

import { useCollection, useMemoFirebase } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { collection, query, orderBy } from "firebase/firestore";
import { Skeleton } from '@/components/ui/skeleton';
import type { Berita } from '@/lib/data';

function BeritaGridSkeleton() {
    return (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
                 <Card key={i} className="overflow-hidden flex flex-col bg-muted">
                    <Skeleton className="h-52 w-full" />
                    <CardHeader>
                        <Skeleton className="h-6 w-full mb-2" />
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2 mt-2" />
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <Skeleton className="h-4 w-full mb-2" />
                        <Skeleton className="h-4 w-full" />
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-10 w-full" />
                    </CardFooter>
                </Card>
            ))}
        </div>
    )
}

export default function BeritaPage() {
    const firestore = useFirestore();

    const beritaCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'berita'), orderBy('dibuatPada', 'desc'));
    }, [firestore]);

    const { data: newsArticles, isLoading } = useCollection<Berita>(beritaCollectionRef);

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold">Arsip Berita Desa</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
          Ikuti terus perkembangan, kegiatan, dan pengumuman penting dari pemerintah.
        </p>
      </div>

        {isLoading && <BeritaGridSkeleton />}

        {!isLoading && newsArticles && (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {newsArticles.map((article) => {
                    const formattedDate = article.dibuatPada
                        ? new Date(article.dibuatPada.seconds * 1000).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                        })
                        : 'Tanggal tidak tersedia';
                    const excerpt = article.isi.substring(0, 100) + '...';

                    return (
                        <Card key={article.id} className="overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                            <div className="relative h-52 w-full bg-muted">
                                <Link href={`/berita/${article.id}`}>
                                    <img
                                        src={article.gambarUrl}
                                        alt={`Gambar untuk ${article.judul}`}
                                        className="w-full h-full object-cover"
                                    />
                                </Link>
                            </div>
                            <CardHeader>
                                <CardTitle className="font-headline text-lg h-14 line-clamp-2">
                                    <Link href={`/berita/${article.id}`} className="hover:text-primary transition-colors">
                                        {article.judul}
                                    </Link>
                                </CardTitle>
                                <CardDescription>{formattedDate}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-muted-foreground text-sm line-clamp-3">{excerpt}</p>
                            </CardContent>
                            <CardFooter>
                                <Button asChild variant="secondary" className="w-full">
                                    <Link href={`/berita/${article.id}`}>
                                    Baca Selengkapnya
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
        )}

        {!isLoading && !newsArticles?.length && (
            <div className="text-center py-16">
                <p className="text-muted-foreground">Belum ada berita yang dipublikasikan.</p>
            </div>
        )}
    </div>
  );
}
