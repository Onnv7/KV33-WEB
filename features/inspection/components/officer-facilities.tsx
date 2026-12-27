import { useState } from 'react';
import { Modal } from '@/shared/ui/modal';
import TextInput from '@/shared/ui/text-input';
import { inspectionService } from '@/features/inspection/inspection.service';
import type { RegistrationBatch } from '@/features/inspection/types/inspection.types';
import { formatFacilityAddress } from '@/features/inspection/facility-address';
import { useResource } from '@/shared/hooks/use-resource';

type Props = { batch: RegistrationBatch; officerId: string };

export function OfficerFacilities({ batch, officerId }: Props) {
  const [open, setOpen] = useState(false);
  const count = useResource(batch.id + ':' + officerId, () =>
    inspectionService.listFacilities(
      { batchId: batch.id, page: 1, pageSize: 1 },
      officerId,
    ),
  );
  if (count.error)
    return (
      <button
        className="text-destructive text-sm underline"
        onClick={count.retry}
      >
        Thử tải lại số cơ sở
      </button>
    );
  if (!count.data)
    return <p className="text-muted-foreground text-sm">Đang tải số cơ sở…</p>;
  return (
    <div className="text-muted-foreground shrink-0 px-2 text-sm">
      Đang quản lý {count.data.totalItems} cơ sở trong {batch.name} ·{' '}
      <button
        className="text-primary font-medium hover:underline"
        onClick={() => setOpen(true)}
      >
        Xem danh sách
      </button>
      {open && (
        <FacilityList
          batch={batch}
          officerId={officerId}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

function FacilityList({
  batch,
  officerId,
  onClose,
}: Props & { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [key, setKey] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error, retry } = useResource(
    JSON.stringify([batch.id, officerId, key, page]),
    () =>
      inspectionService.listFacilities(
        { batchId: batch.id, page, pageSize: 10, key },
        officerId,
      ),
  );
  const button =
    'border-border rounded-lg border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50';
  return (
    <Modal open onClose={onClose} title={'Cơ sở đang quản lý · ' + batch.name}>
      <form
        className="mb-3 flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setKey(query.trim());
          setPage(1);
        }}
      >
        <TextInput
          variant="compact"
          aria-label="Tìm cơ sở"
          placeholder="Tên cơ sở hoặc mã PC07"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button className={button + ' shrink-0'}>Tìm kiếm</button>
      </form>
      {loading && 'Đang tải danh sách…'}
      {error && (
        <button className={button} onClick={retry}>
          Thử lại
        </button>
      )}
      {data && (
        <>
          {!data.facilityList.length && 'Không tìm thấy cơ sở phù hợp.'}
          <ul className="divide-border divide-y text-sm">
            {data.facilityList.map((item) => (
              <li key={item.id} className="py-2">
                <p className="text-foreground font-medium">
                  {item.name} · {item.pc07RecordCode || '—'}
                </p>
                <p className="text-muted-foreground">
                  {formatFacilityAddress(item) || '—'}
                </p>
              </li>
            ))}
          </ul>
          {data.totalPages > 1 && (
            <div className="mt-3 flex items-center justify-between text-sm">
              <button
                disabled={page <= 1}
                className={button}
                onClick={() => setPage(page - 1)}
              >
                Trước
              </button>
              Trang {page}/{data.totalPages}
              <button
                disabled={page >= data.totalPages}
                className={button}
                onClick={() => setPage(page + 1)}
              >
                Sau
              </button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
