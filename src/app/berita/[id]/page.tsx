
'use client';

import { useDoc, useMemoFirebase } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import { CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { doc } from 'firebase/firestore';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { Berita } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

function BeritaDetailSkeleton() {
    return (
        <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
            <article className="max-w-4xl mx-auto">
                 <div className="mb-8">
                    <Skeleton className="h-10 w-48" />
                </div>
                 <header className="mb-8 text-center">
                    <Skeleton className="h-12 w-full max-w-2xl mx-auto mb-4" />
                    <Skeleton className="h-5 w-40 mx-auto" />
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
  const desaId = "Batumarta-1";
  const articleId = params.id as string;

  const beritaDocRef = useMemoFirebase(() => {
    if (!firestore || !articleId) return null;
    return doc(firestore, 'Desa', desaId, 'Berita', articleId);
  }, [firestore, articleId]);

  const { data: article, isLoading, error } = useDoc<Berita>(beritaDocRef);

  if (isLoading) {
    return <BeritaDetailSkeleton />;
  }

  // Only call notFound if loading is finished and there's still no article
  if (!isLoading && !article) {
    notFound();
  }
  
  // This ensures article is not null past this point for type safety
  if (!article) return <BeritaDetailSkeleton />;

  const formattedDate = article.tanggalPublish
    ? new Date(article.tanggalPublish).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Tanggal tidak tersedia';

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <article className="max-w-4xl mx-auto">
        <div className="mb-8">
            <Link href="/berita" passHref>
                <Button variant="outline">
                    &larr; Kembali ke Arsip Berita
                </Button>
            </Link>
        </div>
        
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-5xl font-headline font-bold mb-4">{article.judul}</h1>
          <div className="flex items-center justify-center text-muted-foreground text-sm">
            <Calendar className="h-4 w-4 mr-2" />
            <span>{formattedDate}</span>
          </div>
        </header>

        <div className="relative h-64 md:h-96 w-full mb-8 rounded-lg overflow-hidden shadow-lg">
          <Image
            src={article.image.imageUrl}
            alt={article.image.description}
            fill
            className="object-cover"
            data-ai-hint={article.image.imageHint || 'village news'}
            priority
          />
        </div>

        <div className="prose prose-lg max-w-none mx-auto text-foreground/80 leading-relaxed whitespace-pre-wrap">
            <p>{article.isiBerita}</p>
        </div>
      </article>
    </div>
  );
}
