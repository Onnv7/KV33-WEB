type LoadingOverlayProps = {
  isLoading: boolean;
  text?: string;
};

export default function LoadingOverlay({
  isLoading,
  text = "Đang xử lý...",
}: LoadingOverlayProps) {
  if (!isLoading) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center
        bg-foreground/30 backdrop-blur-md"
      role="status"
      aria-live="polite"
      aria-label={text}
    >
      <div
        className="flex flex-col items-center gap-5
          rounded-2xl border border-border
          bg-card px-10 py-8
          shadow-2xl shadow-foreground/10"
      >
        {/* Spinner */}
        <div className="relative h-14 w-14">
          <div
            className="absolute inset-0 rounded-full
              border-[4px] border-muted"
          />

          <div
            className="absolute inset-0 rounded-full
              border-[4px] border-transparent
              border-t-primary border-r-secondary
              animate-spin"
          />

          <div
            className="absolute inset-[12px] rounded-full
              bg-primary/10"
          />
        </div>

        {/* Loading text */}
        <div className="space-y-1 text-center">
          <p className="text-sm font-semibold text-foreground">{text}</p>

          <p className="text-xs text-muted-foreground">
            Vui lòng chờ trong giây lát
          </p>
        </div>
      </div>
    </div>
  );
}
