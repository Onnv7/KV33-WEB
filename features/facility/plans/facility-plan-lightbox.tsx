import {
  ChevronLeft,
  ChevronRight,
  Download,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import Image from 'next/image';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePlanImage } from './facility-plan-image';
import type { FacilityPlan } from './facility-plans.api';

const iconButton =
  'hover:bg-muted inline-flex size-9 shrink-0 items-center justify-center rounded-lg disabled:opacity-40';

export function ZoomablePlanImage({
  image,
  label,
  downloadName,
  onError,
}: {
  image: { url: string } | null | undefined;
  label: string;
  downloadName?: string;
  onError?: () => void;
}) {
  const [zoom, setZoom] = useState(1);

  return (
    <>
      <div className="border-border bg-muted flex h-[60dvh] items-start overflow-auto rounded-xl border">
        {image ? (
          <div
            className="relative shrink-0"
            style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
          >
            <Image
              src={image.url}
              alt={label}
              fill
              unoptimized
              className="object-contain"
              onError={onError}
            />
          </div>
        ) : (
          <p className="text-muted-foreground m-auto p-4 text-sm" role="status">
            {image === null
              ? 'Không thể tải ảnh sơ đồ mặt bằng.'
              : 'Đang tải ảnh...'}
          </p>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1">
        <button
          type="button"
          aria-label="Thu nhỏ"
          className={iconButton}
          disabled={!image || zoom === 1}
          onClick={() => setZoom(zoom - 0.5)}
        >
          <ZoomOut size={18} />
        </button>
        <span
          className="text-muted-foreground min-w-10 text-center text-sm"
          aria-live="polite"
        >
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          aria-label="Phóng to"
          className={iconButton}
          disabled={!image || zoom === 3}
          onClick={() => setZoom(zoom + 0.5)}
        >
          <ZoomIn size={18} />
        </button>
        {image && downloadName && (
          <a
            href={image.url}
            download={downloadName}
            className="border-border hover:bg-muted ml-auto inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"
          >
            <Download size={16} />
            Tải ảnh
          </a>
        )}
      </div>
    </>
  );
}

function FullPlanImage({
  facilityId,
  batchId,
  planId,
  label,
}: {
  facilityId: string;
  batchId: string;
  planId: string;
  label: string;
}) {
  const image = usePlanImage(facilityId, batchId, planId, 'file');
  const extension =
    image?.type === 'image/png'
      ? 'png'
      : image?.type === 'image/webp'
        ? 'webp'
        : 'jpg';

  return (
    <ZoomablePlanImage
      image={image}
      label={label}
      downloadName={`so-do-mat-bang-${planId}.${extension}`}
    />
  );
}

export function PlanLightbox({
  plans,
  index,
  onNavigate,
  onClose,
  renderImage,
}: {
  plans: { id: string; caption: string | null }[];
  index: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
  renderImage: (planId: string, label: string) => ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const plan = plans[index];
  const label = plan.caption || `Sơ đồ mặt bằng ${index + 1}`;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="Xem sơ đồ mặt bằng"
      className="border-border bg-card text-foreground m-auto w-[calc(100%-2rem)] max-w-5xl rounded-xl border p-4 shadow-2xl backdrop:bg-black/60 sm:p-5"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.stopPropagation();
        if (event.key === 'ArrowLeft' && index > 0) onNavigate(index - 1);
        if (event.key === 'ArrowRight' && index < plans.length - 1)
          onNavigate(index + 1);
      }}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h3 className="min-w-0 flex-1 text-sm font-semibold break-words">
          {label}
        </h3>
        <button
          type="button"
          aria-label="Ảnh trước"
          className={iconButton}
          disabled={index === 0}
          onClick={() => onNavigate(index - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-muted-foreground text-sm" aria-live="polite">
          {index + 1} / {plans.length}
        </span>
        <button
          type="button"
          aria-label="Ảnh tiếp theo"
          className={iconButton}
          disabled={index === plans.length - 1}
          onClick={() => onNavigate(index + 1)}
        >
          <ChevronRight size={18} />
        </button>
        <button
          type="button"
          aria-label="Đóng sơ đồ mặt bằng"
          autoFocus
          className={iconButton}
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>
      <Fragment key={plan.id}>{renderImage(plan.id, label)}</Fragment>
    </dialog>
  );
}

export function FacilityPlanLightbox({
  facilityId,
  batchId,
  ...props
}: {
  facilityId: string;
  batchId: string;
  plans: FacilityPlan[];
  index: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
}) {
  return (
    <PlanLightbox
      {...props}
      renderImage={(planId, label) => (
        <FullPlanImage
          facilityId={facilityId}
          batchId={batchId}
          planId={planId}
          label={label}
        />
      )}
    />
  );
}
