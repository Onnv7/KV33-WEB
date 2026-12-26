export function FacilityLayoutStatus({
  loading,
  unavailable,
  retry,
}: {
  loading: boolean;
  unavailable: boolean;
  retry: () => void;
}) {
  if (loading)
    return (
      <p role="status" className="text-sm">
        Đang tải các cột cơ sở. Vui lòng chờ trước khi lưu.
      </p>
    );
  if (!unavailable) return null;
  return (
    <div role="alert" className="flex items-center gap-3 text-sm text-red-600">
      <span>Không tải được các cột cơ sở. Vui lòng thử lại trước khi lưu.</span>
      <button type="button" onClick={retry} className="underline">
        Thử lại
      </button>
    </div>
  );
}
