"use client";

import { useState, useMemo } from 'react';
import { useCollection, useMemoFirebase } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import { collection } from 'firebase/firestore';
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, Search, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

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

function UmkmSkeleton() {
    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, index) => (
                <Card key={index} className="overflow-hidden flex flex-col">
                    <Skeleton className="h-56 w-full" />
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <Skeleton className="h-4 w-full mb-2" />
                        <Skeleton className="h-4 w-5/6" />
                    </CardContent>
                    <div className="p-6 pt-0">
                        <Skeleton className="h-6 w-1/2" />
                    </div>
                </Card>
            ))}
        </div>
    )
}

export default function UmkmPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const firestore = useFirestore();
  const desaId = "Batumarta-1";

  const umkmCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'Desa', desaId, 'UMKM');
  }, [firestore]);

  const { data: umkmList, isLoading } = useCollection<UMKM>(umkmCollectionRef);

  const filteredUmkm = useMemo(() => {
    if (!umkmList) return [];
    if (!searchTerm) return umkmList;
    return umkmList.filter(item =>
      item.namaUMKM.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.bidangUsaha.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.deskripsiUMKM.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, umkmList]);

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold">Direktori UMKM</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
          Temukan dan dukung usaha mikro, kecil, dan menengah yang ada di Desa Batumarta 1.
        </p>
      </div>

      <div className="max-w-xl mx-auto mb-12">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Cari UMKM berdasarkan nama, kategori, atau produk..."
            className="w-full pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      {isLoading && <UmkmSkeleton />}

      {!isLoading && filteredUmkm.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredUmkm.map((umkm) => (
            <Card key={umkm.id} className="overflow-hidden group flex flex-col">
              <div className="relative h-56 w-full">
                <img
                    src={umkm.image.imageUrl}
                    alt={umkm.image.description}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={umkm.image.imageHint}
                />
              </div>
              <CardHeader>
                <CardTitle className="font-headline text-xl">{umkm.namaUMKM}</CardTitle>
                <CardDescription className="text-accent-foreground font-semibold">{umkm.bidangUsaha}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-muted-foreground text-sm">{umkm.deskripsiUMKM}</p>
              </CardContent>
              <div className="p-6 pt-0">
                 <div className="flex items-center gap-2 text-sm text-primary font-medium">
                    <Phone className="h-4 w-4" />
                    <span>{umkm.kontak}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        !isLoading && (
            <div className="text-center py-16">
            <p className="text-muted-foreground">{searchTerm ? "Tidak ada UMKM yang cocok dengan pencarian Anda." : "Belum ada data UMKM."}</p>
            </div>
        )
      )}
    </div>
  );
}
