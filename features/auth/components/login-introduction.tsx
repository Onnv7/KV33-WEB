export function LoginIntroduction() {
  return (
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

            <p className="text-xs text-white/80">Quản lý dữ liệu tập trung</p>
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
            Một nền tảng quản lý tập trung giúp bạn theo dõi, cập nhật và xử lý
            dữ liệu nhanh chóng trong một giao diện thống nhất.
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
  );
}
