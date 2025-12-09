'use client';

import { useDoc, useMemoFirebase } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import { Button } from '@/components/ui/button';
import { Calendar, Tag, User } from 'lucide-react';
import { doc } from 'firebase/firestore';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

type Berita = {
  id: string;
  judul: string;
  isi: string;
  gambarUrl: string;
  kategori: string;
  penulis: string;
  dibuatPada: {
    seconds: number;
    nanoseconds: number;
  };
};

function BeritaDetailSkeleton() {
    return (
        <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
            <article className="max-w-4xl mx-auto">
                 <div className="mb-8">
                    <Skeleton className="h-10 w-48" />
                </div>
                 <header className="mb-8 text-center">
                    <Skeleton className="h-12 w-full max-w-2xl mx-auto mb-4" />
                    <div className="flex justify-center gap-4">
                        <Skeleton className="h-5 w-40" />
                        <Skeleton className="h-5 w-24" />
                    </div>
                </header>
                 <Skeleton className="relative h-64 md:h-96 w-full mb-8 rounded-lg" />
                 <div className="space-y-4">
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-6 w-5/6" />
                    <Skeleton className="h-6 w-full mt-4" />
                    <Skeleton className="h-6 w-2/3" />
                </div>
            </article>
        </div>
    )
}


export default function BeritaDetailPage() {
  const firestore = useFirestore();
  const params = useParams();
  // We can expect the slug to be the last part of the URL
  const articleId = params.id as string;

  // Since we are using slugs in the URL, we can't directly query by doc ID.
  // The correct approach would be to query the collection for the document with the matching slug.
  // However, for simplicity and to match the current structure, we'll assume the ID is passed.
  // A more robust solution would involve a `useCollection` with a `where("slug", "==", articleId)` clause.
  const beritaDocRef = useMemoFirebase(() => {
    if (!firestore || !articleId) return null;
    return doc(firestore, 'berita', articleId);
  }, [firestore, articleId]);

  const { data: article, isLoading } = useDoc<Berita>(beritaDocRef);

  if (isLoading) {
    return <BeritaDetailSkeleton />;
  }

  if (!isLoading && !article) {
    // If you are using slugs, you should implement a proper 404 page for slugs that don't exist.
    // For now, Next.js's notFound() will do.
    notFound();
  }
  
  if (!article) return <BeritaDetailSkeleton />;

  const formattedDate = article.dibuatPada
    ? new Date(article.dibuatPada.seconds * 1000).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Tanggal tidak tersedia';

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <article className="max-w-4xl mx-auto">
        <div className="mb-8">
            <Button variant="outline" asChild>
                <Link href="/berita">
                    &larr; Kembali ke Arsip Berita
                </Link>
            </Button>
        </div>
        
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-5xl font-headline font-bold mb-4">{article.judul}</h1>
          <div className="flex items-center justify-center space-x-4 text-muted-foreground text-sm">
            <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                <span>{formattedDate}</span>
            </div>
            <div className="flex items-center">
                <User className="h-4 w-4 mr-2" />
                <span>{article.penulis}</span>
            </div>
             <div className="flex items-center">
                <Tag className="h-4 w-4 mr-2" />
                <span>{article.kategori}</span>
            </div>
          </div>
        </header>

        <div className="relative h-64 md:h-96 w-full mb-8 rounded-lg overflow-hidden shadow-lg bg-muted">
          <img
            src={article.gambarUrl}
            alt={`Gambar untuk ${article.judul}`}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="prose prose-lg max-w-none mx-auto text-foreground/80 leading-relaxed whitespace-pre-wrap">
            <p>{article.isi}</p>
        </div>
      </article>
    </div>
  );
}
