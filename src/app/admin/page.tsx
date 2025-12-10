
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, Newspaper, LayoutDashboard, GalleryHorizontal, Store, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';

function AdminDashboardSkeleton() {
    return (
        <div className="container mx-auto px-4 md:px-6 py-12">
            <div className="flex justify-between items-center mb-8">
                <Skeleton className="h-10 w-64" />
                <Skeleton className="h-10 w-24" />
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-48 mb-2" />
                    <Skeleton className="h-5 w-80" />
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Skeleton className="h-32 w-full rounded-lg" />
                        <Skeleton className="h-32 w-full rounded-lg" />
                        <Skeleton className="h-32 w-full rounded-lg" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}


export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!isUserLoading && !user) {
        router.push('/login');
    }
  }, [isUserLoading, user, router]);


  const handleLogout = () => {
    signOut(auth)
      .then(() => {
        toast({
          title: 'Logout Berhasil',
          description: 'Anda telah berhasil keluar.',
        });
        router.push('/login');
      })
      .catch((error) => {
        toast({
          variant: 'destructive',
          title: 'Logout Gagal',
          description: 'Terjadi kesalahan saat mencoba keluar.',
        });
      });
  };

  // Show a loading state while checking for user
  if (isUserLoading) {
    return <AdminDashboardSkeleton />;
  }
  
  if (!user) {
      return <AdminDashboardSkeleton />; // Or a login prompt
  }


  return (
    <div className="container mx-auto px-4 md:px-6 py-12">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-headline font-bold text-primary">
          Dashboard Admin
        </h1>
        <Button onClick={handleLogout} variant="outline">
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </header>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-primary">Selamat Datang, {user?.email || 'Admin'}</CardTitle>
          <CardDescription>
            Dari sini Anda dapat mengelola konten yang ada di website Desa Batumarta 1.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="mb-8 w-full max-w-4xl mx-auto">
                <Image 
                    src="https://radarpalembang.bacakoran.co/upload/a052d745a48d3f8e4977979c39ae861a.jpg"
                    alt="Suasana Desa Batumarta"
                    width={1280}
                    height={720}
                    className="rounded-lg shadow-lg object-contain w-full h-auto"
                    priority
                />
            </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Link href="/admin/berita" passHref>
                <Card className="hover:shadow-md hover:border-primary/50 transition-all">
                    <CardHeader className='flex-row items-center gap-4'>
                        <Newspaper className="h-8 w-8 text-primary" />
                        <CardTitle className="font-headline text-xl">Kelola Berita</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Tambah, edit, atau hapus artikel berita.</p>
                    </CardContent>
                </Card>
            </Link>
            <Link href="/admin/galeri" passHref>
                <Card className="hover:shadow-md hover:border-primary/50 transition-all">
                    <CardHeader className='flex-row items-center gap-4'>
                        <GalleryHorizontal className="h-8 w-8 text-primary" />
                        <CardTitle className="font-headline text-xl">Kelola Galeri</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Tambah atau hapus foto di galeri kegiatan.</p>
                    </CardContent>
                </Card>
            </Link>
            <Link href="/admin/umkm" passHref>
                <Card className="hover:shadow-md hover:border-primary/50 transition-all">
                    <CardHeader className='flex-row items-center gap-4'>
                        <Store className="h-8 w-8 text-primary" />
                        <CardTitle className="font-headline text-xl">Kelola UMKM</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Kelola daftar usaha unggulan desa.</p>
                    </CardContent>
                </Card>
            </Link>
            <Link href="/admin/aspirasi" passHref>
                <Card className="hover:shadow-md hover:border-primary/50 transition-all">
                    <CardHeader className='flex-row items-center gap-4'>
                        <MessageSquare className="h-8 w-8 text-primary" />
                        <CardTitle className="font-headline text-xl">Kelola Aspirasi</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Lihat dan kelola aspirasi dari warga.</p>
                    </CardContent>
                </Card>
            </Link>
             <Link href="/" target="_blank" passHref>
                <Card className="hover:shadow-md hover:border-primary/50 transition-all">
                    <CardHeader className='flex-row items-center gap-4'>
                        <LayoutDashboard className="h-8 w-8 text-primary" />
                        <CardTitle className="font-headline text-xl">Lihat Website</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Buka halaman utama website di tab baru.</p>
                    </CardContent>
                </Card>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
