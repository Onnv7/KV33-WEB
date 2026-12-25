'use client';

import { LoginIntroduction } from './login-introduction';
import { LoginForm } from './login-form';
export default function LoginScreen() {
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
            <LoginIntroduction />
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
              <LoginForm />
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
}
