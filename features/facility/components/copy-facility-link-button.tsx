'use client';

import { Link2 } from 'lucide-react';
import { useToast } from '@/shared/toast/use-toast';
import { facilityViewLink } from '@/features/facility/hooks/use-facility-link';

type CopyFacilityLinkButtonProps = {
  facilityId: string;
  className: string;
  disabled?: boolean;
};

export function CopyFacilityLinkButton({
  facilityId,
  className,
  disabled,
}: CopyFacilityLinkButtonProps) {
  const toast = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(facilityViewLink(facilityId));
      toast.success({ title: 'Sao chép liên kết', message: 'Đã sao chép liên kết' });
    } catch {
      toast.warning({
        title: 'Sao chép liên kết',
        message: 'Không thể sao chép liên kết.',
      });
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      disabled={disabled || !facilityId}
      className={className}
    >
      <Link2 size={15} />
      Sao chép liên kết
    </button>
  );
}
