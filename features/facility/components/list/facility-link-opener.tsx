'use client';

import { Suspense } from 'react';
import {
  useFacilityLinkOpener,
  type FacilityLinkMode,
} from '@/features/facility/hooks/use-facility-link';
import type { GetFacilityResponse } from '@/features/facility/types/facility-response.types';

type FacilityLinkOpenerProps = {
  batchId?: string;
  ready: boolean;
  canEdit: (facility: GetFacilityResponse) => boolean | Promise<boolean>;
  openView: (facilityId: string) => void;
  openEdit: (facilityId: string) => void;
  setLink: (facilityId: string | null, mode?: FacilityLinkMode) => void;
};

function LinkOpener(props: FacilityLinkOpenerProps) {
  useFacilityLinkOpener(props);
  return null;
}

export function FacilityLinkOpener(props: FacilityLinkOpenerProps) {
  return (
    <Suspense fallback={null}>
      <LinkOpener {...props} />
    </Suspense>
  );
}
