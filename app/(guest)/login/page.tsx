'use client';
import Input from '../../../components/ui/text-input';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  LoginFormData,
  loginSchema,
} from '../../../lib/features/auth/schemas/login.schema';
import { authService } from '../../../lib/features/auth/auth.service';
import { useToast } from '../../../lib/hooks/useContext/toast/use-toast';
import { useRouter } from 'next/navigation';
import { tokenStore } from '../../../lib/store/token';
import { useAuth } from '../../../lib/hooks/useContext/auth/use-auth';
import LoadingCard from '../../../components/ui/loading-overlay';
import LoadingSpinner from '../../../components/ui/loading-overlay';
import LoadingOverlay from '../../../components/ui/loading-overlay';
import { zodResolver } from '@hookform/resolvers/zod';

const page = () => {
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
  const { isLoading, isAuthenticated, login } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const handleOnLogin = async (data: LoginFormData) => {
    // try {

    if (errors) {
      // toast.error({title: ""})
    }
    await login(data);
    toast.success({ title: 'Đăng nhập', message: 'Đăng nhập thành công!' });
    router.replace('/dashboard');
    // } catch (error) {
    //   console.error(error);
    //   toast.error({
    //     title: "Lỗi đăng nhập",
    //     message: "Tên đăng nhập hoặc mật khẩu sai",
    //   });
    // }
  };
  return (
    <div className="bg-background relative min-h-screen overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="bg-background/15 absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full blur-[100px]" />
        <div className="bg-secondary/15 absolute top-1/4 -right-32 h-[500px] w-[500px] rounded-full blur-[100px]" />
        <div className="bg-primary/10 absolute bottom-[-200px] left-1/3 h-[450px] w-[450px] rounded-full blur-[100px]" />

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Main */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl">
          {/* Card */}
          <div className="grid overflow-hidden rounded-[32px] border border-white/80 bg-white/80 shadow-[0_30px_80px_-20px_rgba(15,23,42,0.25)] backdrop-blur-xl lg:grid-cols-[1fr_460px]">
            {/* LEFT */}
            <div className="from-primary via-primary to-secondary relative hidden overflow-hidden bg-gradient-to-br p-12 lg:flex lg:flex-col lg:justify-between">
              {/* Decorative circles */}
              <div className="absolute -top-32 -right-32 h-80 w-80 rounded-full border border-white/10" />
              <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full border border-white/10" />

              <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

              {/* Content */}
              <div className="relative z-10">
                {/* Logo */}
                <div className="mb-10 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20 backdrop-blur-md">
                    <svg
                      className="h-6 w-6 text-white"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 3l8 4.5v5c0 4.8-3.4 7.6-8 8.5-4.6-.9-8-3.7-8-8.5v-5L12 3z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12l2 2 4-4"
                      />
                    </svg>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-white">
                      HỆ THỐNG QUẢN LÝ CSDL KV33
                    </p>

                    <p className="text-xs text-white/80">
                      Quản lý dữ liệu tập trung
                    </p>
                  </div>
                </div>

                {/* Heading */}
                <div className="max-w-md">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.8)]" />
                    Hệ thống đang hoạt động
                  </div>

                  <h2 className="text-4xl leading-tight font-bold tracking-tight text-white">
                    Quản lý công việc
                    <br />
                    <span className="text-white/90">đơn giản và hiệu quả.</span>
                  </h2>

                  <p className="mt-6 text-sm leading-7 text-white/80">
                    Một nền tảng quản lý tập trung giúp bạn theo dõi, cập nhật
                    và xử lý dữ liệu nhanh chóng trong một giao diện thống nhất.
                  </p>
                </div>

                {/* Features */}
                <div className="mt-10 space-y-4">
                  <div className="flex items-center gap-3 text-sm text-white/90">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 12l2 2 4-4"
                        />
                        <circle cx="12" cy="12" r="9" />
                      </svg>
                    </div>

                    <span>Quản lý dữ liệu tập trung</span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-white/90">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 15v2"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M7 10V7a5 5 0 0110 0v3"
                        />
                        <rect x="4" y="10" width="16" height="10" rx="2" />
                      </svg>
                    </div>

                    <span>Bảo mật và phân quyền</span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-white/90">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>

                    <span>Truy cập nhanh chóng</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="relative z-10 flex items-center justify-between text-xs text-white/60">
                <span>© 2026 Hệ thống quản lý</span>
                <span>v1.0.0</span>
              </div>
            </div>

            {/* RIGHT - LOGIN */}
            <div className="bg-white p-7 sm:p-10 lg:p-12">
              {/* Mobile Logo */}
              <div className="mb-8 flex items-center gap-3 lg:hidden">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
                  <svg
                    className="h-6 w-6 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3l8 4.5v5c0 4.8-3.4 7.6-8 8.5-4.6-.9-8-3.7-8-8.5v-5L12 3z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4"
                    />
                  </svg>
                </div>

                <div>
                  <p className="text-foreground text-sm font-bold">
                    HỆ THỐNG QUẢN LÝ
                  </p>
                  <p className="text-xs text-slate-400">
                    Quản lý dữ liệu tập trung
                  </p>
                </div>
              </div>

              {/* Heading */}
              <div className="mb-8">
                <h1 className="text-foreground text-3xl font-bold tracking-tight">
                  Chào mừng trở lại
                </h1>
                <p className="text-muted-foreground mt-2 text-sm leading-6">
                  Đăng nhập để tiếp tục sử dụng hệ thống
                </p>
              </div>

              {/* Form */}
              <form
                className="space-y-5"
                onSubmit={handleSubmit(handleOnLogin)}
              >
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
                    <span className="text-sm font-medium text-slate-700">
                      Mật khẩu
                    </span>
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
                        <rect
                          width="18"
                          height="11"
                          x="3"
                          y="10"
                          rx="2"
                          ry="2"
                        />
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
                        aria-label={
                          showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                        }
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
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 12h14"
                      />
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

              {/* Security */}
              <div className="border-border bg-muted mt-8 flex items-center gap-3 rounded-xl border px-4 py-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100">
                  <svg
                    className="h-4 w-4 text-emerald-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3l7 4v5c0 4.5-3 7.3-7 8-4-.7-7-3.5-7-8V7l7-4z"
                    />

                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4"
                    />
                  </svg>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-700">
                    Kết nối an toàn
                  </p>

                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Thông tin đăng nhập được bảo vệ
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-8 flex items-center justify-center gap-3 text-xs text-slate-400">
                <button className="transition hover:text-slate-600">
                  Điều khoản sử dụng
                </button>

                <span>•</span>

                <button className="transition hover:text-slate-600">
                  Chính sách riêng tư
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default page;
