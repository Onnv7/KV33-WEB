import Image from 'next/image';
import { useState } from 'react';
import {
  PlanLightbox,
  ZoomablePlanImage,
} from '../plans/facility-plan-lightbox';
import {
  publicFacilityShareApi,
  type SharedFacility,
} from './public-facility-share.api';

function SharedPlanImage({ url, label }: { url: string; label: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <ZoomablePlanImage
      image={failed ? null : { url }}
      label={label}
      onError={() => setFailed(true)}
    />
  );
}

function SharedPlanThumbnail({
  url,
  label,
  onOpen,
}: {
  url: string;
  label: string;
  onOpen: () => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      aria-label={`Xem ${label}`}
      className="bg-muted focus-visible:ring-primary relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg text-sm focus-visible:ring-2"
      onClick={onOpen}
    >
      {failed ? (
        <span className="text-muted-foreground px-2 text-center">
          Không thể tải ảnh thu nhỏ.
        </span>
      ) : (
        <Image
          src={url}
          alt={label}
          fill
          unoptimized
          className="object-contain"
          onError={() => setFailed(true)}
        />
      )}
    </button>
  );
}

export function SharedPlanGallery({
  token,
  plans,
}: {
  token: string;
  plans: SharedFacility['plans'];
}) {
  const [activeIndex, setActiveIndex] = useState<number>();

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {plans.map((plan, index) => {
          const label = plan.caption || `Sơ đồ mặt bằng ${index + 1}`;
          return (
            <li key={plan.id}>
              <SharedPlanThumbnail
                url={publicFacilityShareApi.planUrl(token, plan.id, 'thumb')}
                label={label}
                onOpen={() => setActiveIndex(index)}
              />
              {plan.caption && (
                <p className="text-muted-foreground mt-1 text-xs break-words">
                  {plan.caption}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {activeIndex !== undefined && (
        <PlanLightbox
          plans={plans}
          index={activeIndex}
          onNavigate={setActiveIndex}
          onClose={() => setActiveIndex(undefined)}
          renderImage={(planId, label) => (
            <SharedPlanImage
              url={publicFacilityShareApi.planUrl(token, planId, 'file')}
              label={label}
            />
          )}
        />
      )}
    </>
  );
}
