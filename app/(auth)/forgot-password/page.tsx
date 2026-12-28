'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { forgotPasswordSchema, type ForgotPasswordSchema } from '@/schema/auth.schema';
import { forgotPassword } from '@/API/auth.api';
import { useOtpStore } from '@/store/otp.store';
import { OtpType } from '@/lib/enums';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { setOtpData } = useOtpStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordSchema>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const { mutateAsync: forgotPasswordMutate, isPending } = useMutation({
    mutationFn: forgotPassword,
  });

  const onSubmit = async (data: ForgotPasswordSchema) => {
    const { success, response } = await forgotPasswordMutate(data);
    if (!success) return toast.error(typeof response === 'string' ? response : 'Failed to send password reset email');

    setOtpData(data.email, OtpType.PASSWORD_RESET);
    toast.success('Password reset email sent. Please check your inbox.');
    router.push('/verify-otp');
  };

  return (
    <div className="w-full max-w-md space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#121212]">Forgot Password</h1>
        <p className="mt-2 text-[#666666]">Enter your email and we&apos;ll send you a reset code</p>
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

        <Button
          type="submit"
          className="w-full h-12 rounded-lg bg-[#FFD966] text-[#121212] font-bold text-base border-2 border-[#121212] shadow-[4px_4px_0_0_#121212] hover:bg-[#FFE082] hover:shadow-[2px_2px_0_0_#121212] transition-all disabled:opacity-50"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            'Send Reset Code'
          )}
        </Button>

        <Link
          href="/login"
          className="flex items-center justify-center gap-2 text-sm font-semibold text-[#121212] hover:text-[#666] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </Link>
      </form>
    </div>
  );
}
