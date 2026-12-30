'use client';

import { useCallback, useEffect, useEffectEvent, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/shared/toast/use-toast';
import { facilityApi } from '@/features/facility/facility.api';
import type { GetFacilityResponse } from '@/features/facility/types/facility-response.types';

export type FacilityLinkMode = 'view' | 'edit';

const facilityParam = 'facility';
const modeParam = 'mode';

export function facilityViewLink(facilityId: string) {
  const params = new URLSearchParams({ [facilityParam]: facilityId });
  return `${window.location.origin}${window.location.pathname}?${params}`;
}

export function useFacilityLinkActions() {
  const router = useRouter();
  const pathname = usePathname();

  const setLink = useCallback(
    (facilityId: string | null, mode: FacilityLinkMode = 'view') => {
      const params = new URLSearchParams(window.location.search);
      params.delete(facilityParam);
      params.delete(modeParam);
      if (facilityId) {
        params.set(facilityParam, facilityId);
        if (mode === 'edit') params.set(modeParam, 'edit');
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [router, pathname],
  );

  return setLink;
}

type FacilityLinkOpenerProps = {
  batchId?: string;
  ready: boolean;
  canEdit: (facility: GetFacilityResponse) => boolean | Promise<boolean>;
  openView: (facilityId: string) => void;
  openEdit: (facilityId: string) => void;
  setLink: (facilityId: string | null, mode?: FacilityLinkMode) => void;
};

export function useFacilityLinkOpener({
  batchId,
  ready,
  canEdit,
  openView,
  openEdit,
  setLink,
}: FacilityLinkOpenerProps) {
  const searchParams = useSearchParams();
  const { error } = useToast();
  const handled = useRef(false);
  const linkedId = searchParams.get(facilityParam);
  const linkedMode: FacilityLinkMode =
    searchParams.get(modeParam) === 'edit' ? 'edit' : 'view';

  const resolveLink = useEffectEvent(
    async (facilityId: string, mode: FacilityLinkMode, batch: string) => {
      try {
        const facility = await facilityApi.getFacility(facilityId, batch);
        if (!facility) {
          error({
            title: 'Xem thông tin cơ sở',
            message: 'Không tìm thấy thông tin cơ sở.',
          });
          setLink(null);
          return;
        }
        if (mode === 'edit' && (await canEdit(facility))) {
          openEdit(facilityId);
          return;
        }
        openView(facilityId);
        if (mode === 'edit') setLink(facilityId, 'view');
      } catch {
        setLink(null);
      }
    },
  );

  useEffect(() => {
    if (handled.current || !ready || !batchId) return;
    handled.current = true;
    if (!linkedId) return;
    void resolveLink(linkedId, linkedMode, batchId);
  }, [ready, batchId, linkedId, linkedMode]);
}
