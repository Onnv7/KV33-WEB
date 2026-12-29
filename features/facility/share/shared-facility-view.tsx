'use client';

import axios from 'axios';
import { Building2, Images, LinkIcon, ListPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  InfoItem,
  SectionCard,
} from '../components/view/view-facility-presentation';
import {
  publicFacilityShareApi,
  type SharedFacility,
} from './public-facility-share.api';
import { formatShareExpiry } from './share-format';
import { SharedPlanGallery } from './shared-plan-gallery';

type State =
  | { status: 'loading' }
  | { status: 'ready'; data: SharedFacility }
  | { status: 'notFound' | 'expired' | 'failed' };

const messages = {
  notFound: 'Link chia sẻ không tồn tại hoặc đã bị hủy.',
  expired: 'Link chia sẻ đã hết hạn.',
  failed: 'Không thể tải thông tin cơ sở. Vui lòng thử lại.',
};

export function SharedFacilityView({ token }: { token: string }) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    publicFacilityShareApi.get(token, controller.signal).then(
      (data) => setState({ status: 'ready', data }),
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const code = axios.isAxiosError(error)
          ? error.response?.status
          : undefined;
        setState({
          status:
            code === 404 ? 'notFound' : code === 410 ? 'expired' : 'failed',
        });
      },
    );
    return () => controller.abort();
  }, [token, attempt]);

  return (
    <main className="bg-background min-h-dvh flex-1">
      <header className="border-border bg-card border-b">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4">
          <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
            <Building2 size={18} />
          </div>
          <h1 className="text-foreground text-base font-semibold">
            Thông tin cơ sở
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-5 px-4 py-5">
        {state.status === 'loading' && (
          <p
            className="text-muted-foreground py-14 text-center text-sm"
            role="status"
          >
            Đang tải thông tin cơ sở...
          </p>
        )}

        {state.status !== 'loading' && state.status !== 'ready' && (
          <div
            role="alert"
            className="border-border flex flex-col items-center rounded-2xl border border-dashed px-5 py-14 text-center"
          >
            <div className="bg-muted mb-3 flex size-14 items-center justify-center rounded-2xl">
              <LinkIcon size={26} className="text-muted-foreground" />
            </div>
            <p className="text-foreground text-sm font-semibold">
              {messages[state.status]}
            </p>
            {state.status === 'failed' && (
              <button
                type="button"
                onClick={() => {
                  setState({ status: 'loading' });
                  setAttempt((value) => value + 1);
                }}
                className="border-border text-foreground hover:bg-muted mt-4 inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium transition"
              >
                Thử lại
              </button>
            )}
          </div>
        )}

        {state.status === 'ready' && (
          <>
            <div>
              <h2 className="text-foreground text-xl font-bold break-words">
                {state.data.facility.name}
              </h2>
              <p className="text-muted-foreground mt-1 text-sm break-words">
                {state.data.facility.batchName}
              </p>
            </div>

            <SectionCard title="Thông tin chi tiết" icon={ListPlus}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {state.data.facility.fields.map(({ label, value }, index) => (
                  <InfoItem
                    key={index}
                    label={label}
                    value={
                      value && (
                        <span className="whitespace-pre-wrap">{value}</span>
                      )
                    }
                  />
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Sơ đồ mặt bằng" icon={Images}>
              {state.data.plans.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Chưa có sơ đồ mặt bằng.
                </p>
              ) : (
                <SharedPlanGallery token={token} plans={state.data.plans} />
              )}
            </SectionCard>

            <footer className="text-muted-foreground pb-2 text-center text-xs">
              {formatShareExpiry(state.data.expiresAt)}
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
