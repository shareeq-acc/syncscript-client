'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { verifyOtpSchema, type VerifyOtpSchema } from '@/schema/auth.schema';
import { verifyOtp, resendOtp } from '@/API/auth.api';
import { useOtpStore } from '@/store/otp.store';
import { OtpType, OtpChannel } from '@/lib/enums';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function VerifyOtpPage() {
  const router = useRouter();
  const { email, otpType, otpChannel, setResetToken } = useOtpStore();
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email: email || '',
      type: otpType || undefined,
      otpChannel: otpChannel,
      otp: '',
    },
  });

  useEffect(() => {
    if (email) setValue('email', email);
    if (otpType) setValue('type', otpType);
    setValue('otpChannel', otpChannel);
  }, [email, otpType, otpChannel, setValue]);

  useEffect(() => {
    if (!email || !otpType) {
      router.push('/forgot-password');
      return;
    }

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [email, otpType, router]);

  const { mutateAsync: verifyOtpMutate, isPending } = useMutation({
    mutationFn: verifyOtp,
  });

  const { mutateAsync: resendOtpMutate, isPending: isResending } = useMutation({
    mutationFn: resendOtp,
  });

  const onSubmit = async (data: { email: string; type: OtpType; otpChannel: OtpChannel; otp: string }) => {
    const { success, response } = await verifyOtpMutate(data);
    if (!success) return toast.error(typeof response === 'string' ? response : 'Failed to verify OTP');

    if ('token' in response && response.token) {
      setResetToken(response.token);
      toast.success('OTP verified successfully');
      router.push('/reset-password');
    } else {
      toast.success('OTP verified successfully');

      // Check if this is email verification and redirect back to original page
      if (otpType === OtpType.EMAIL_VERIFICATION) {
        const redirectPath = typeof window !== 'undefined' ? sessionStorage.getItem('emailVerificationRedirect') : null;
        if (redirectPath) {
          sessionStorage.removeItem('emailVerificationRedirect');
          router.push(redirectPath);
          return;
        } else {
          router.push('/dashboard/profile');
          return;
        }
      }

      router.push('/login');
    }
  };

  const handleResend = async () => {
    if (!email || !otpType) return;

    const { success, response } = await resendOtpMutate({
      email,
      type: otpType,
      otpChannel,
    });
    if (!success) return toast.error(typeof response === 'string' ? response : 'Failed to resend OTP');

    toast.success('OTP resent successfully');
    setTimer(60);
    setCanResend(false);
  };

  if (!email || !otpType) {
    return null;
  }

  return (
    <div className="w-full max-w-md space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#121212]">Verify OTP</h1>
        <p className="mt-2 text-[#666666]">Enter the verification code sent to {email}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="otp" className="text-sm font-semibold text-[#121212]">
            Verification Code
          </Label>
          <Input
            id="otp"
            type="text"
            placeholder="Enter 6-digit code"
            maxLength={6}
            className="h-11 rounded-lg border-2 border-[#121212] bg-white text-[#121212] placeholder:text-[#999] focus-visible:ring-2 focus-visible:ring-[#FFD966] focus-visible:ring-offset-2 text-center text-lg tracking-widest"
            {...register('otp')}
            aria-invalid={errors.otp ? 'true' : 'false'}
          />
          {errors.otp && <p className="text-sm text-red-600">{errors.otp.message}</p>}
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-[#666666]">
            {canResend ? 'You can resend the code now' : <>Resend code in <span className="font-semibold text-[#121212]">{timer}s</span></>}
          </span>
          <button
            type="button"
            onClick={handleResend}
            disabled={!canResend || isResending}
            className="font-semibold text-[#121212] hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isResending ? 'Resending...' : 'Resend'}
          </button>
        </div>

        <Button
          type="submit"
          className="w-full h-12 rounded-lg bg-[#FFD966] text-[#121212] font-bold text-base border-2 border-[#121212] shadow-[4px_4px_0_0_#121212] hover:bg-[#FFE082] hover:shadow-[2px_2px_0_0_#121212] transition-all disabled:opacity-50"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Verifying...
            </>
          ) : (
            'Verify Code'
          )}
        </Button>
      </form>
    </div>
  );
}
