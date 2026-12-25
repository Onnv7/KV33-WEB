import Link from 'next/link';

import { DashboardPreview } from './dashboard-preview';
import { LandingFeatures } from './landing-features';
export default function HomePage() {
  return (
    <main className="bg-background text-foreground min-h-screen overflow-hidden">
      {/* Header */}
      <header className="border-border bg-background/95 sticky top-0 z-50 border-b backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-primary flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-lg">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-7 w-7"
              >
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                <path d="M12 7c2 3 4 4 2 8-1 2-4 2-5 0-1-2 0-4 2-6 0 2 1 2 1 2" />
              </svg>
            </div>

            <div>
              <p className="text-lg font-extrabold tracking-wide">
                Đội PCCC&CNCH Khu vực 33
              </p>
            </div>
          </Link>

          <nav className="text-muted-foreground hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#home" className="hover:text-primary transition">
              Trang chủ
            </a>
            <a href="#features" className="hover:text-primary transition">
              Tính năng
            </a>
            <a href="#about" className="hover:text-primary transition">
              Giới thiệu
            </a>
            <a href="#contact" className="hover:text-primary transition">
              Liên hệ
            </a>
          </nav>

          <Link
            href="/login"
            className="bg-primary hover:bg-primary-hover inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white shadow-md transition"
          >
            Đăng nhập
            <span>→</span>
          </Link>
        </div>
      </header>
      {/* Hero */}
      <section id="home" className="relative isolate">
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center opacity-[0.06]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=2400&q=90')",
          }}
        />

        <div className="bg-background/70 absolute inset-0 -z-10" />

        <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-24">
          <div>
            <div className="border-primary/20 bg-primary/5 text-primary mb-7 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold tracking-wide">
              <span className="bg-primary h-2 w-2 rounded-full" />
              HỆ THỐNG QUẢN LÝ NGHIỆP VỤ PCCC & CNCH
            </div>

            <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Quản lý khoa học.
              <br />
              <span className="text-primary">An toàn chủ động.</span>
            </h1>

            <p className="text-muted-foreground mt-7 max-w-xl text-base leading-8 sm:text-lg">
              Nền tảng số hóa công tác quản lý cơ sở về phòng cháy, chữa cháy và
              cứu nạn, cứu hộ. Tập trung dữ liệu, tối ưu quy trình nghiệp vụ và
              nâng cao hiệu quả quản lý.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/login"
                className="bg-primary hover:bg-primary-hover inline-flex items-center justify-center gap-3 rounded-xl px-7 py-4 font-semibold text-white shadow-lg transition hover:-translate-y-0.5"
              >
                Truy cập hệ thống
                <span>→</span>
              </Link>

              <a
                href="#features"
                className="border-border bg-card hover:border-primary/40 hover:text-primary inline-flex items-center justify-center gap-2 rounded-xl border px-7 py-4 font-semibold transition"
              >
                Khám phá tính năng
                <span>↓</span>
              </a>
            </div>

            <div className="text-muted-foreground mt-10 flex flex-wrap gap-x-7 gap-y-4 text-sm">
              <span className="flex items-center gap-2">
                <span className="text-success font-bold">✓</span>
                Dữ liệu tập trung
              </span>
              <span className="flex items-center gap-2">
                <span className="text-success font-bold">✓</span>
                Theo dõi tiến độ
              </span>
              <span className="flex items-center gap-2">
                <span className="text-success font-bold">✓</span>
                Báo cáo nhanh chóng
              </span>
            </div>
          </div>

          <DashboardPreview />
        </div>
      </section>
      <LandingFeatures /> {/* Call to action */}
      <section id="about" className="bg-background px-6 py-20 lg:px-10">
        <div className="border-primary/15 bg-primary/5 mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-3xl border p-8 sm:p-12 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="text-primary text-sm font-bold tracking-widest uppercase">
              Quản lý hiệu quả
            </p>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Dữ liệu tập trung.
              <br />
              Nghiệp vụ liền mạch.
            </h2>

            <p className="text-muted-foreground mt-4 leading-7">
              Đăng nhập để truy cập các chức năng nghiệp vụ theo quyền được cấp
              và bắt đầu quản lý công việc của bạn.
            </p>
          </div>

          <Link
            href="/login"
            className="bg-primary hover:bg-primary-hover shrink-0 rounded-xl px-7 py-4 font-semibold text-white shadow-lg transition"
          >
            Đăng nhập hệ thống →
          </Link>
        </div>
      </section>
      {/* Footer */}
      <footer id="contact" className="border-border bg-card border-t px-6 py-7">
        <div className="text-muted-foreground mx-auto flex max-w-7xl flex-col justify-between gap-3 text-sm sm:flex-row">
          <p>
            © {new Date().getFullYear()} FIREGUARD. Hệ thống quản lý PCCC &
            CNCH.
          </p>
          <p>Quản lý chuyên nghiệp · Dữ liệu tập trung · An toàn bền vững</p>
        </div>
      </footer>
    </main>
  );
}
