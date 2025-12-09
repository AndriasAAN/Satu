
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { MessageSquareQuote, Loader2 } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

type Aspirasi = {
    id: string;
    nama: string;
    pesan: string;
    createdAt: {
        seconds: number;
        nanoseconds: number;
    };
};

function AspirasiListSkeleton() {
    return (
        <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, index) => (
                 <Card key={index} className="flex flex-col">
                    <CardHeader>
                        <div className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-5 w-32" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

export default function PengaduanMasyarakatPage() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        nama: '',
        nik: '',
        alamat: '',
        telepon: '',
        pesan: '',
    });

    const aspirasiCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'Aspirasi'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: allComplaints, isLoading: isLoadingComplaints } = useCollection<Aspirasi>(aspirasiCollectionRef);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!firestore) {
            toast({ variant: 'destructive', title: 'Error', description: 'Koneksi database gagal.' });
            return;
        }

        setIsSubmitting(true);
        const aspirasiCollection = collection(firestore, 'Aspirasi');

        addDoc(aspirasiCollection, {
            nama: formData.nama,
            nik: formData.nik, // Storing for admin reference, not displayed publicly
            alamat: formData.alamat, // Storing for admin reference
            telepon: formData.telepon, // Storing for admin reference
            pesan: formData.pesan,
            createdAt: serverTimestamp(),
            status: 'baru' // e.g., 'baru', 'dibaca', 'ditindaklanjuti'
        })
        .then(() => {
            toast({
                title: "Pengaduan Terkirim",
                description: "Terima kasih! Aspirasi Anda telah dicatat.",
            });
             // Reset form
            setFormData({
                nama: '', nik: '', alamat: '', telepon: '', pesan: '',
            });
        })
        .catch(error => {
             toast({
                variant: "destructive",
                title: "Gagal Menyimpan",
                description: "Terjadi kesalahan saat menyimpan aspirasi Anda. Silakan coba lagi.",
            });
        })
        .finally(() => {
            setIsSubmitting(false);
        });
    };

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold">Pengaduan Masyarakat</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
          Sampaikan aspirasi, kritik, atau saran Anda untuk kemajuan Desa Batumarta 1.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Form Section */}
        <div className="lg:col-span-1">
            <Card className="sticky top-24">
                <CardHeader>
                    <CardTitle>Formulir Pengaduan</CardTitle>
                    <CardDescription>Silakan isi data diri dan sampaikan masukan Anda. Identitas Anda (selain nama) tidak akan dipublikasikan.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="nama">Nama Lengkap</Label>
                            <Input id="nama" value={formData.nama} onChange={handleChange} required disabled={isSubmitting} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="nik">NIK (Nomor Induk Kependudukan)</Label>
                            <Input id="nik" value={formData.nik} onChange={handleChange} required disabled={isSubmitting}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="alamat">Alamat Lengkap</Label>
                            <Textarea id="alamat" value={formData.alamat} onChange={handleChange} required disabled={isSubmitting}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="telepon">Nomor Telepon/HP (WhatsApp)</Label>
                            <Input id="telepon" type="tel" value={formData.telepon} onChange={handleChange} required disabled={isSubmitting}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="pesan">Isi Aspirasi, Kritik, atau Saran</Label>
                            <Textarea id="pesan" value={formData.pesan} onChange={handleChange} required rows={4} placeholder="Tuliskan pesan Anda di sini..." disabled={isSubmitting}/>
                        </div>
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                             {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Kirim Pengaduan
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>

        {/* Complaints List Section */}
        <div className="lg:col-span-2">
            <h2 className="text-2xl font-headline font-semibold mb-6">Daftar Aspirasi Warga (Terbaru)</h2>
            
            {isLoadingComplaints && <AspirasiListSkeleton />}

            {!isLoadingComplaints && (
                 <div className="space-y-6">
                    {allComplaints && allComplaints.length > 0 ? (
                        allComplaints.map((complaint) => (
                             <Card key={complaint.id} className="flex flex-col">
                                <CardHeader>
                                    <div className="flex items-center gap-4">
                                    <div className="bg-muted rounded-full p-3">
                                        <MessageSquareQuote className="h-6 w-6 text-primary"/>
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{complaint.nama}</CardTitle>
                                        <CardDescription>{complaint.createdAt ? new Date(complaint.createdAt.seconds * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Baru saja'}</CardDescription>
                                    </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <p className="text-muted-foreground italic">"{complaint.pesan}"</p>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <p className="text-muted-foreground text-center py-10">Belum ada aspirasi yang tercatat.</p>
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}

