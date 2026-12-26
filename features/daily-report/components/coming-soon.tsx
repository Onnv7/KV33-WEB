export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="bg-card border-border rounded-lg border p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Chức năng đang được xây dựng.
      </p>
    </div>
  );
}
