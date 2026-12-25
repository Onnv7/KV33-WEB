export function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="bg-primary/10 absolute -top-5 -right-5 h-40 w-40 rounded-full blur-3xl" />
      <div className="bg-secondary/10 absolute -bottom-5 -left-5 h-40 w-40 rounded-full blur-3xl" />

      <div className="border-border bg-card shadow-foreground/5 relative rounded-2xl border p-5 shadow-2xl sm:p-7">
        <div className="border-border flex items-center justify-between border-b pb-5">
          <div>
            <p className="text-lg font-bold">Tổng quan hệ thống</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Không gian quản lý nghiệp vụ
            </p>
          </div>

          <div className="bg-primary/10 text-primary flex h-11 w-11 items-center justify-center rounded-xl">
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
              icon: '▦',
              title: 'Quản lý cơ sở',
              description: 'Hồ sơ tập trung',
              color: 'bg-secondary/10 text-secondary',
            },
            {
              icon: '◷',
              title: 'Lịch kiểm tra',
              description: 'Theo dõi tiến độ',
              color: 'bg-primary/10 text-primary',
            },
            {
              icon: '▤',
              title: 'Báo cáo công tác',
              description: 'Tổng hợp dữ liệu',
              color: 'bg-warning/10 text-warning',
            },
            {
              icon: '♙',
              title: 'Tài khoản',
              description: 'Phân quyền truy cập',
              color: 'bg-success/10 text-success',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="border-border bg-muted/50 hover:border-primary/30 rounded-xl border p-4 transition"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg text-xl ${item.color}`}
              >
                {item.icon}
              </div>
              <p className="text-muted-foreground mt-4 text-sm">{item.title}</p>
              <p className="mt-1 font-bold">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="border-success/20 bg-success/5 mt-5 flex items-center gap-3 rounded-xl border p-4">
          <div className="bg-success/10 text-success flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold">
            ✓
          </div>
          <div>
            <p className="text-sm font-semibold">
              Sẵn sàng cho công tác quản lý
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              Truy cập theo quyền được cấp
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
