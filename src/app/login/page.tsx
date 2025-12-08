
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword, AuthError } from 'firebase/auth';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { LogIn } from 'lucide-react';
import { initiateEmailSignIn } from '@/firebase/non-blocking-login';

const loginSchema = z.object({
  email: z.string().email({ message: 'Format email tidak valid.' }),
  password: z.string().min(6, { message: 'Kata sandi minimal 6 karakter.' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<AuthError | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'aanweb@example.com',
      password: 'adminweb1',
    },
  });

  useEffect(() => {
    // Redirect if user is already logged in
    if (user && !isUserLoading) {
      toast({
        title: 'Login Berhasil',
        description: 'Selamat datang kembali, Admin!',
      });
      router.push('/admin');
    }
  }, [user, isUserLoading, router, toast]);

  useEffect(() => {
    if (loginError) {
      let errorMessage = 'Terjadi kesalahan saat login.';
      if (loginError.code === 'auth/user-not-found' || loginError.code === 'auth/wrong-password' || loginError.code === 'auth/invalid-credential') {
        errorMessage = 'Email atau kata sandi yang Anda masukkan salah. Pastikan akun sudah dibuat di Firebase Console.';
      }
      toast({
        variant: 'destructive',
        title: 'Login Gagal',
        description: errorMessage,
      });
      setIsLoading(false);
      setLoginError(null); // Reset error
    }
  }, [loginError, toast]);


  const onSubmit = (data: LoginFormValues) => {
    setIsLoading(true);
    // Use the non-blocking sign-in function
    initiateEmailSignIn(auth, data.email, data.password);
  
    // The onAuthStateChanged listener in useUser will handle the redirect.
    // We can add a catch here to specifically handle sign-in errors.
    signInWithEmailAndPassword(auth, data.email, data.password)
      .catch((error: AuthError) => {
        setLoginError(error);
      });
  };

  // Prevent rendering form if user is already logged in and redirecting
  if (isUserLoading || user) {
      return (
        <div className="container flex min-h-[calc(100vh-10rem)] items-center justify-center py-12">
            <p>Memeriksa status login...</p>
        </div>
      );
  }

  return (
    <div className="container flex min-h-[calc(100vh-10rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-headline">Admin Login</CardTitle>
          <CardDescription>
            Silakan masuk untuk mengelola konten website.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="admin@example.com"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kata Sandi</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="******"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Memproses...' : <> <LogIn className="mr-2 h-4 w-4" /> Masuk </>}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
