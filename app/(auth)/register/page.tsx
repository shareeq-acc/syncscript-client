'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { registerSchema, type RegisterSchema } from '@/schema/auth.schema';
import { register as registerUser } from '@/API/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function RegisterPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
  });

  const { mutateAsync: registerMutate, isPending } = useMutation({
    mutationFn: registerUser,
  });

  const onSubmit = async (data: RegisterSchema) => {
    const { success, response } = await registerMutate({ ...data });
    if (!success) return toast.error(typeof response === 'string' ? response : 'Registration failed');

    if ('user' in response && 'token' in response) {
      const { user, token } = response;
      setUser(user);
      setToken(token);
      toast.success('Registration successful');
      router.push('/dashboard/profile');
    }
  };

  return (
    <div className="w-full max-w-md space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#121212]">Create an account</h1>
        <p className="mt-2 text-[#666666]">Enter your information to get started</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-sm font-semibold text-[#121212]">
            Full Name
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="John Doe"
            className="h-11 rounded-lg border-2 border-[#121212] bg-white text-[#121212] placeholder:text-[#999] focus-visible:ring-2 focus-visible:ring-[#FFD966] focus-visible:ring-offset-2"
            {...register('name')}
            aria-invalid={errors.name ? 'true' : 'false'}
          />
          {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-semibold text-[#121212]">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            className="h-11 rounded-lg border-2 border-[#121212] bg-white text-[#121212] placeholder:text-[#999] focus-visible:ring-2 focus-visible:ring-[#FFD966] focus-visible:ring-offset-2"
            {...register('email')}
            aria-invalid={errors.email ? 'true' : 'false'}
          />
          {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-semibold text-[#121212]">
            Password
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="Create a strong password"
            className="h-11 rounded-lg border-2 border-[#121212] bg-white text-[#121212] placeholder:text-[#999] focus-visible:ring-2 focus-visible:ring-[#FFD966] focus-visible:ring-offset-2"
            {...register('password')}
            aria-invalid={errors.password ? 'true' : 'false'}
          />
          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
        </div>

        <Button
          type="submit"
          className="w-full h-12 rounded-lg bg-[#FFD966] text-[#121212] font-bold text-base border-2 border-[#121212] shadow-[4px_4px_0_0_#121212] hover:bg-[#FFE082] hover:shadow-[2px_2px_0_0_#121212] transition-all disabled:opacity-50"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            'Create account'
          )}
        </Button>

        <p className="text-center text-sm text-[#666666]">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[#121212] hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
