export const formatNumber = (value?: number | null) => {
  if (value === undefined || value === null || Number.isNaN(Number(value))) {
    return 'Chưa cập nhật';
  }

  return Number(value).toLocaleString('vi-VN');
};

export const InfoItem = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value?: React.ReactNode;
  icon?: React.ElementType;
}) => (
  <div className="border-border/70 bg-background hover:border-primary/30 hover:bg-primary/[0.02] min-w-0 rounded-xl border p-3.5 transition">
    <div className="mb-2 flex items-center gap-2">
      {Icon && <Icon size={15} className="text-muted-foreground shrink-0" />}
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
    </div>

    <div className="text-foreground text-sm leading-relaxed font-semibold break-words">
      {value !== undefined && value !== null && value !== ''
        ? value
        : 'Chưa cập nhật'}
    </div>
  </div>
);

export const SectionCard = ({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description?: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) => (
  <section className="border-border bg-card overflow-hidden rounded-2xl border">
    <div className="border-border/70 flex items-start gap-3 border-b px-4 py-4 sm:px-5">
      <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <h3 className="text-foreground text-sm font-bold">{title}</h3>
        {description && (
          <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </div>

    <div className="p-4 sm:p-5">{children}</div>
  </section>
);
