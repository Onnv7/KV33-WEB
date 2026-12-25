import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-lg">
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
              {/* <p className="text-[10px] font-medium tracking-[0.16em] text-muted-foreground">
                PCCC & CNCH MANAGEMENT
              </p> */}
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
            <a href="#home" className="transition hover:text-primary">
              Trang chủ
            </a>
            <a href="#features" className="transition hover:text-primary">
              Tính năng
            </a>
            <a href="#about" className="transition hover:text-primary">
              Giới thiệu
            </a>
            <a href="#contact" className="transition hover:text-primary">
              Liên hệ
            </a>
          </nav>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-primary-hover"
          >
            Đăng nhập
            <span>→</span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section id="home" className="relative isolate">
        {/* Replace this URL with your own background image */}
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center opacity-[0.06]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=2400&q=90')",
          }}
        />

        <div className="absolute inset-0 -z-10 bg-background/70" />

        <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-24">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-xs font-bold tracking-wide text-primary">
              <span className="h-2 w-2 rounded-full bg-primary" />
              HỆ THỐNG QUẢN LÝ NGHIỆP VỤ PCCC & CNCH
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Quản lý khoa học.
              <br />
              <span className="text-primary">An toàn chủ động.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              Nền tảng số hóa công tác quản lý cơ sở về phòng cháy, chữa cháy và
              cứu nạn, cứu hộ. Tập trung dữ liệu, tối ưu quy trình nghiệp vụ và
              nâng cao hiệu quả quản lý.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-primary px-7 py-4 font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-primary-hover"
              >
                Truy cập hệ thống
                <span>→</span>
              </Link>

              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-7 py-4 font-semibold transition hover:border-primary/40 hover:text-primary"
              >
                Khám phá tính năng
                <span>↓</span>
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="font-bold text-success">✓</span>
                Dữ liệu tập trung
              </span>
              <span className="flex items-center gap-2">
                <span className="font-bold text-success">✓</span>
                Theo dõi tiến độ
              </span>
              <span className="flex items-center gap-2">
                <span className="font-bold text-success">✓</span>
                Báo cáo nhanh chóng
              </span>
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-5 -top-5 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -bottom-5 -left-5 h-40 w-40 rounded-full bg-secondary/10 blur-3xl" />

            <div className="relative rounded-2xl border border-border bg-card p-5 shadow-2xl shadow-foreground/5 sm:p-7">
              <div className="flex items-center justify-between border-b border-border pb-5">
                <div>
                  <p className="text-lg font-bold">Tổng quan hệ thống</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Không gian quản lý nghiệp vụ
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="h-6 w-6"
                  >
                    <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                  </svg>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                {[
                  {
                    icon: "▦",
                    title: "Quản lý cơ sở",
                    description: "Hồ sơ tập trung",
                    color: "bg-secondary/10 text-secondary",
                  },
                  {
                    icon: "◷",
                    title: "Lịch kiểm tra",
                    description: "Theo dõi tiến độ",
                    color: "bg-primary/10 text-primary",
                  },
                  {
                    icon: "▤",
                    title: "Báo cáo công tác",
                    description: "Tổng hợp dữ liệu",
                    color: "bg-warning/10 text-warning",
                  },
                  {
                    icon: "♙",
                    title: "Tài khoản",
                    description: "Phân quyền truy cập",
                    color: "bg-success/10 text-success",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-border bg-muted/50 p-4 transition hover:border-primary/30"
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-xl ${item.color}`}
                    >
                      {item.icon}
                    </div>
                    <p className="mt-4 text-sm text-muted-foreground">
                      {item.title}
                    </p>
                    <p className="mt-1 font-bold">{item.description}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl border border-success/20 bg-success/5 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success/10 font-bold text-success">
                  ✓
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    Sẵn sàng cho công tác quản lý
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Truy cập theo quyền được cấp
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-t border-border bg-muted/40 px-6 py-20 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
              Chức năng hệ thống
            </p>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Tối ưu công tác quản lý PCCC & CNCH
            </h2>

            <p className="mt-4 leading-7 text-muted-foreground">
              Các công cụ hỗ trợ quản lý thông tin cơ sở, tổ chức kiểm tra và
              tổng hợp dữ liệu nghiệp vụ trên một nền tảng thống nhất.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                number: "01",
                title: "Quản lý cơ sở",
                description:
                  "Lưu trữ, tra cứu và cập nhật thông tin, hồ sơ cơ sở thuộc phạm vi quản lý.",
                icon: "▦",
              },
              {
                number: "02",
                title: "Lịch kiểm tra",
                description:
                  "Theo dõi lịch kiểm tra định kỳ, đột xuất và kết quả thực hiện.",
                icon: "◷",
              },
              {
                number: "03",
                title: "Báo cáo công tác",
                description:
                  "Tổng hợp số liệu nghiệp vụ, hỗ trợ lập và theo dõi báo cáo công tác.",
                icon: "▤",
              },
              {
                number: "04",
                title: "Quản lý tài khoản",
                description:
                  "Phân quyền người dùng và kiểm soát truy cập theo vai trò.",
                icon: "♙",
              },
            ].map((item) => (
              <div
                key={item.number}
                className="group rounded-2xl border border-border bg-card p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-foreground/5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl text-primary">{item.icon}</span>
                  <span className="text-sm font-bold text-muted-foreground/50">
                    {item.number}
                  </span>
                </div>

                <h3 className="mt-7 text-lg font-bold">{item.title}</h3>

                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section id="about" className="bg-background px-6 py-20 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-3xl border border-primary/15 bg-primary/5 p-8 sm:p-12 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-widest text-primary">
              Quản lý hiệu quả
            </p>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Dữ liệu tập trung.
              <br />
              Nghiệp vụ liền mạch.
            </h2>

            <p className="mt-4 leading-7 text-muted-foreground">
              Đăng nhập để truy cập các chức năng nghiệp vụ theo quyền được cấp
              và bắt đầu quản lý công việc của bạn.
            </p>
          </div>

          <Link
            href="/login"
            className="shrink-0 rounded-xl bg-primary px-7 py-4 font-semibold text-white shadow-lg transition hover:bg-primary-hover"
          >
            Đăng nhập hệ thống →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-border bg-card px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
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
