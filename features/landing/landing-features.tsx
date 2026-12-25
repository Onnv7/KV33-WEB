export function LandingFeatures() {
  return (
    <section
      id="features"
      className="border-border bg-muted/40 border-t px-6 py-20 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-primary text-sm font-bold tracking-[0.18em] uppercase">
            Chức năng hệ thống
          </p>

          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Tối ưu công tác quản lý PCCC & CNCH
          </h2>

          <p className="text-muted-foreground mt-4 leading-7">
            Các công cụ hỗ trợ quản lý thông tin cơ sở, tổ chức kiểm tra và tổng
            hợp dữ liệu nghiệp vụ trên một nền tảng thống nhất.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              number: '01',
              title: 'Quản lý cơ sở',
              description:
                'Lưu trữ, tra cứu và cập nhật thông tin, hồ sơ cơ sở thuộc phạm vi quản lý.',
              icon: '▦',
            },
            {
              number: '02',
              title: 'Lịch kiểm tra',
              description:
                'Theo dõi lịch kiểm tra định kỳ, đột xuất và kết quả thực hiện.',
              icon: '◷',
            },
            {
              number: '03',
              title: 'Báo cáo công tác',
              description:
                'Tổng hợp số liệu nghiệp vụ, hỗ trợ lập và theo dõi báo cáo công tác.',
              icon: '▤',
            },
            {
              number: '04',
              title: 'Quản lý tài khoản',
              description:
                'Phân quyền người dùng và kiểm soát truy cập theo vai trò.',
              icon: '♙',
            },
          ].map((item) => (
            <div
              key={item.number}
              className="group border-border bg-card hover:border-primary/30 hover:shadow-foreground/5 rounded-2xl border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-primary text-3xl">{item.icon}</span>
                <span className="text-muted-foreground/50 text-sm font-bold">
                  {item.number}
                </span>
              </div>

              <h3 className="mt-7 text-lg font-bold">{item.title}</h3>

              <p className="text-muted-foreground mt-3 text-sm leading-7">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
