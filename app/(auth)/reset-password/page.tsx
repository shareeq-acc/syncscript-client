'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { resetPasswordSchema, type ResetPasswordSchema } from '@/schema/auth.schema';
import { z } from 'zod';
import { resetPassword } from '@/API/auth.api';
import { useOtpStore } from '@/store/otp.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { resetToken, clearOtpData } = useOtpStore();
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const formSchema = resetPasswordSchema.omit({ resetToken: true });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const newPassword = watch('newPassword');

  useEffect(() => {
    if (!resetToken) router.push('/login');
  }, [resetToken, router]);

  const { mutateAsync: resetPasswordMutate, isPending } = useMutation({
    mutationFn: resetPassword,
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    if (!resetToken) {
      toast.error('Invalid reset token. Please request a new password reset.');
      router.push('/forgot-password');
      return;
    }

    if (data.newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setPasswordError('');
    const { success, response } = await resetPasswordMutate({
      ...data,
      resetToken,
    });
    if (!success) return toast.error(typeof response === 'string' ? response : 'Failed to reset password');

    clearOtpData();
    toast.success('Password reset successfully');
    router.push('/login');
  };

  if (!resetToken) return null;

  return (
    <div className="w-full max-w-md space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#121212]">Reset Password</h1>
        <p className="mt-2 text-[#666666]">Enter your new password below</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="newPassword" className="text-sm font-semibold text-[#121212]">
            New Password
          </Label>
          <Input
            id="newPassword"
            type="password"
            placeholder="Enter your new password"
            className="h-11 rounded-lg border-2 border-[#121212] bg-white text-[#121212] placeholder:text-[#999] focus-visible:ring-2 focus-visible:ring-[#FFD966] focus-visible:ring-offset-2"
            {...register('newPassword')}
            aria-invalid={errors.newPassword ? 'true' : 'false'}
          />
          {errors.newPassword && <p className="text-sm text-red-600">{errors.newPassword.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-sm font-semibold text-[#121212]">
            Confirm Password
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Confirm your new password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (e.target.value !== newPassword) {
                setPasswordError('Passwords do not match');
              } else {
                setPasswordError('');
              }
            }}
            className="h-11 rounded-lg border-2 border-[#121212] bg-white text-[#121212] placeholder:text-[#999] focus-visible:ring-2 focus-visible:ring-[#FFD966] focus-visible:ring-offset-2"
          />
          {passwordError && <p className="text-sm text-red-600">{passwordError}</p>}
        </div>

        <Button
          type="submit"
          className="w-full h-12 rounded-lg bg-[#FFD966] text-[#121212] font-bold text-base border-2 border-[#121212] shadow-[4px_4px_0_0_#121212] hover:bg-[#FFE082] hover:shadow-[2px_2px_0_0_#121212] transition-all disabled:opacity-50"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Resetting...
            </>
          ) : (
            'Reset Password'
          )}
        </Button>

        <Link href="/login" className="flex justify-center text-sm font-semibold text-[#121212] hover:text-[#666] transition-colors">
          Back to login
        </Link>
      </form>
    </div>
  );
}
