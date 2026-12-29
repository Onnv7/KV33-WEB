import Image from 'next/image';
import { useEffect, useState } from 'react';
import { facilityPlansApi, type FacilityPlan } from './facility-plans.api';

type PlanImage = { url: string; type: string };

export function usePlanImage(
  facilityId: string,
  batchId: string,
  imageId: string,
  variant: 'file' | 'thumb',
) {
  const [image, setImage] = useState<PlanImage | null>();

  useEffect(() => {
    let active = true;
    let url: string | undefined;

    facilityPlansApi.getImage(facilityId, batchId, imageId, variant).then(
      (blob) => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        setImage({ url, type: blob.type });
      },
      () => {
        if (active) setImage(null);
      },
    );
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [facilityId, batchId, imageId, variant]);

  return image;
}

export function PlanThumbnail({
  facilityId,
  batchId,
  plan,
  number,
  onOpen,
}: {
  facilityId: string;
  batchId: string;
  plan: FacilityPlan;
  number: number;
  onOpen: () => void;
}) {
  const image = usePlanImage(facilityId, batchId, plan.id, 'thumb');
  const label = plan.caption || `Sơ đồ mặt bằng ${number}`;

  return (
    <button
      type="button"
      aria-label={`Xem ${label}`}
      className="bg-muted focus-visible:ring-primary relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg text-sm focus-visible:ring-2"
      onClick={onOpen}
    >
      {image ? (
        <Image
          src={image.url}
          alt={label}
          fill
          unoptimized
          className="object-contain"
        />
      ) : (
        <span className="text-muted-foreground px-2 text-center">
          {image === null ? 'Không thể tải ảnh thu nhỏ.' : 'Đang tải ảnh...'}
        </span>
      )}
    </button>
  );
}
