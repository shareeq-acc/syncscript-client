'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginSchema, type LoginSchema } from '@/schema/auth.schema';
import { login } from '@/API/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: false,
    },
  });

  const { mutateAsync: loginMutate, isPending } = useMutation({
    mutationFn: login,
  });

  const onSubmit = async (data: LoginSchema) => {
    const { success, response } = await loginMutate(data);
    if (!success) return toast.error(typeof response === 'string' ? response : 'Login failed');

    if ('user' in response && 'token' in response) {
      const { user, token } = response;
      setUser(user);
      setToken(token);
      toast.success('Login successful');
      // Redirect to profile if email is not verified, otherwise go to dashboard
      router.push(user.isEmailVerified ? '/dashboard' : '/dashboard/profile');
    }
  };

  return (
    <div className="w-full max-w-md space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#121212]">Welcome back</h1>
        <p className="mt-2 text-[#666666]">Enter your credentials to access your account</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
            placeholder="Enter your password"
            className="h-11 rounded-lg border-2 border-[#121212] bg-white text-[#121212] placeholder:text-[#999] focus-visible:ring-2 focus-visible:ring-[#FFD966] focus-visible:ring-offset-2"
            {...register('password')}
            aria-invalid={errors.password ? 'true' : 'false'}
          />
          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="remember"
              checked={watch('rememberMe')}
              onCheckedChange={(checked) => setValue('rememberMe', checked === true)}
              className="border-2 border-[#121212] data-[state=checked]:bg-[#FFD966] data-[state=checked]:border-[#121212]"
            />
            <Label htmlFor="remember" className="text-sm font-medium text-[#121212] cursor-pointer">
              Remember me
            </Label>
          </div>
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-[#121212] hover:text-[#666] transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          className="w-full h-12 rounded-lg bg-[#FFD966] text-[#121212] font-bold text-base border-2 border-[#121212] shadow-[4px_4px_0_0_#121212] hover:bg-[#FFE082] hover:shadow-[2px_2px_0_0_#121212] transition-all disabled:opacity-50"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </Button>

        <p className="text-center text-sm text-[#666666]">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-semibold text-[#121212] hover:underline">
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
}
