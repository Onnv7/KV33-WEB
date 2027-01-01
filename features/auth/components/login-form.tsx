'use client';
import Input from '@/shared/ui/text-input';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  LoginFormData,
  loginSchema,
} from '@/features/auth/schemas/login.schema';
import { useToast } from '@/shared/toast/use-toast';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/context/use-auth';
import { zodResolver } from '@hookform/resolvers/zod';

export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });

  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const handleOnLogin = async (data: LoginFormData) => {
    await login(data);
    toast.success({ title: 'Đăng nhập', message: 'Đăng nhập thành công!' });
    router.replace('/dashboard');
  };
  return (
    <form className="space-y-5" onSubmit={handleSubmit(handleOnLogin)}>
      {/* Username */}
      <Input
        id="username"
        label="Tài khoản"
        placeholder="Nhập tài khoản"
        autoComplete="username"
        required
        {...register('username')}
        error={errors.username?.message}
        leftIcon={
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 21a8 8 0 0116 0"
            />
          </svg>
        }
      />

      {/* Password */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">Mật khẩu</span>
        </div>

        <Input
          id="password"
          placeholder="Nhập mật khẩu"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          required
          {...register('password')}
          error={errors.password?.message}
          leftIcon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect width="18" height="11" x="3" y="10" rx="2" ry="2" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 10V7a5 5 0 0110 0v3"
              />
            </svg>
          }
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-gray-400 transition-colors hover:text-gray-600"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.9 5.2A10.8 10.8 0 0121 12a11.8 11.8 0 01-3.1 3.9M6.2 6.2A11.8 11.8 0 003 12s3 7 9 7a9.5 9.5 0 004-.9"
                  />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
                  />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          }
        />
      </div>

      {/* Remember */}
      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            {...register('rememberMe')}
            className="text-primary focus:ring-primary/20 h-4 w-4 rounded border-slate-300 focus:ring-2"
          />

          <span className="text-muted-foreground text-sm">
            Ghi nhớ đăng nhập
          </span>
        </label>
      </div>

      {/* Forgot password */}
      <button
        type="button"
        className="text-primary hover:text-primary text-xs font-medium transition"
      >
        Quên mật khẩu?
      </button>

      {/* Login */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="group bg-primary relative mt-2 flex w-full items-center justify-center overflow-hidden rounded-xl py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:cursor-pointer hover:shadow-xl hover:shadow-indigo-500/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="relative z-10 flex items-center gap-2">
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}

          <svg
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 6l6 6-6 6"
            />
          </svg>
        </span>

        <span className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      </button>
    </form>
  );
}
