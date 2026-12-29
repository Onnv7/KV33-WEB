'use client';

import { Copy, QrCode, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useToast } from '@/shared/toast/use-toast';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { Modal } from '@/shared/ui/modal';
import { facilityShareApi, type ShareLink } from './facility-share.api';
import { ShareDurationPicker } from './share-duration-picker';
import { defaultShareDuration, shareDurationMinutes } from './share-rules';
import { formatShareTime, shareUrl } from './share-format';
import { shareButton, ShareLinkResult } from './share-link-result';

export function FacilityShareModal({
  facilityId,
  facilityName,
  batchId,
  onClose,
}: {
  facilityId: string;
  facilityName: string;
  batchId: string;
  onClose: () => void;
}) {
  const toast = useToast();
  const [duration, setDuration] = useState(defaultShareDuration);
  const [links, setLinks] = useState<ShareLink[]>();
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [selected, setSelected] = useState<ShareLink>();
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<ShareLink>();
  const [isRevoking, setIsRevoking] = useState(false);
  const result = useRef<HTMLDivElement>(null);
  const minutes = shareDurationMinutes(duration);

  useEffect(() => {
    let active = true;
    facilityShareApi.list(facilityId, batchId).then(
      (items) => {
        if (active) setLinks(items);
      },
      () => {
        if (active) setLoadFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [facilityId, batchId, loadAttempt]);

  useEffect(() => {
    result.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success({ title: 'Chia sẻ', message: 'Đã sao chép link.' });
    } catch {
      toast.warning({
        title: 'Chia sẻ',
        message: 'Không thể sao chép. Hãy chọn link và sao chép thủ công.',
      });
    }
  };

  const create = async () => {
    if (minutes === undefined) return;
    setCreating(true);
    try {
      const link = await facilityShareApi.create(facilityId, batchId, minutes);
      setSelected(link);
      setLinks((items) => items && [link, ...items]);
    } catch {
      return;
    } finally {
      setCreating(false);
    }
  };

  const revoke = async () => {
    if (!revoking) return;
    setIsRevoking(true);
    try {
      await facilityShareApi.revoke(revoking.id);
      setLinks((items) => items?.filter(({ id }) => id !== revoking.id));
      setSelected((link) => (link?.id === revoking.id ? undefined : link));
      setRevoking(undefined);
      toast.success({ title: 'Chia sẻ', message: 'Đã hủy link chia sẻ.' });
    } catch {
      return;
    } finally {
      setIsRevoking(false);
    }
  };

  return (
    <>
      <Modal
        open
        onClose={onClose}
        title="Chia sẻ thông tin cơ sở"
        maxWidth="max-w-2xl"
        fitContent
        closeOnEscape={!revoking}
      >
        <div className="space-y-5">
          <div>
            <p className="text-foreground text-sm font-semibold break-words">
              {facilityName}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              Bất kỳ ai có link đều xem được thông tin cơ sở mà không cần đăng
              nhập.
            </p>
          </div>

          <ShareDurationPicker
            value={duration}
            disabled={creating}
            onChange={setDuration}
          />
          <button
            type="button"
            disabled={creating || minutes === undefined}
            onClick={create}
            className="bg-primary hover:bg-primary-hover inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {creating ? 'Đang tạo...' : 'Tạo link'}
          </button>

          {selected && (
            <div ref={result}>
              <ShareLinkResult
                key={selected.id}
                link={selected}
                facilityName={facilityName}
                onCopy={copy}
              />
            </div>
          )}

          <section className="space-y-2">
            <h3 className="text-foreground text-sm font-semibold">
              Link đang hoạt động
            </h3>
            {loadFailed ? (
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <p className="text-muted-foreground">
                  Không thể tải danh sách link.
                </p>
                <button
                  type="button"
                  className={shareButton}
                  onClick={() => {
                    setLoadFailed(false);
                    setLoadAttempt((attempt) => attempt + 1);
                  }}
                >
                  Thử lại
                </button>
              </div>
            ) : !links ? (
              <p className="text-muted-foreground text-sm" role="status">
                Đang tải...
              </p>
            ) : links.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Chưa có link nào đang hoạt động.
              </p>
            ) : (
              <ul className="space-y-2">
                {links.map((link) => (
                  <li
                    key={link.id}
                    className="border-border flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="text-muted-foreground min-w-0 text-xs leading-5">
                      <p className="text-foreground text-sm font-semibold break-words">
                        {link.createdByName || '—'}
                      </p>
                      <p>Tạo lúc {formatShareTime(link.createdAt)}</p>
                      <p>
                        Hết hạn:{' '}
                        {link.expiresAt
                          ? formatShareTime(link.expiresAt)
                          : 'Vĩnh viễn'}
                      </p>
                      <p>{link.viewCount} lượt xem</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        className={shareButton}
                        onClick={() => copy(shareUrl(link.token))}
                      >
                        <Copy size={15} />
                        Copy
                      </button>
                      <button
                        type="button"
                        className={shareButton}
                        onClick={() => setSelected({ ...link })}
                      >
                        <QrCode size={15} />
                        QR
                      </button>
                      <button
                        type="button"
                        className={`${shareButton} !text-red-600`}
                        onClick={() => setRevoking(link)}
                      >
                        <Trash2 size={15} />
                        Hủy
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </Modal>

      <ConfirmModal
        open={!!revoking}
        title="Hủy link chia sẻ"
        confirmLabel="Hủy link"
        loadingLabel="Đang hủy..."
        isLoading={isRevoking}
        onConfirm={revoke}
        onClose={() => setRevoking(undefined)}
      >
        Người đã nhận link hoặc mã QR này sẽ không xem được nữa. Bạn có chắc
        muốn hủy?
      </ConfirmModal>
    </>
  );
}
