'use client';

import axios from 'axios';
import {
  BriefcaseBusiness,
  Building2,
  Images,
  LinkIcon,
  LoaderCircle,
  MapPin,
  UserRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  publicFacilityShareApi,
  type SharedFacility,
} from './public-facility-share.api';
import { formatShareTime } from './share-format';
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

  const fields = state.status === 'ready' ? state.data.facility.fields : [];
  const statusLabels = ['Trạng thái cơ sở', 'Trạng thái hồ sơ'];
  const keyFields = [
    { label: 'Địa chỉ', icon: MapPin },
    { label: 'Cán bộ quản lý', icon: UserRound },
    { label: 'Ngành nghề', icon: BriefcaseBusiness },
  ];
  const heroLabels = [
    'Tên cơ sở',
    ...statusLabels,
    ...keyFields.map(({ label }) => label),
  ];
  const detailFields = fields.filter(
    ({ label }) => !heroLabels.includes(label),
  );

  return (
    <main className="bg-background min-h-dvh flex-1">
      <header className="border-border bg-card sticky top-0 z-10 border-b">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
            <Building2 size={17} />
          </div>
          <h1 className="text-foreground text-sm font-semibold">
            Thông tin cơ sở
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {state.status === 'loading' && (
          <div
            className="border-border bg-card flex flex-col items-center rounded-2xl border px-5 py-14 text-center"
            role="status"
          >
            <LoaderCircle
              size={26}
              className="text-primary mb-3 animate-spin"
            />
            <p className="text-muted-foreground text-sm">
              Đang tải thông tin cơ sở...
            </p>
          </div>
        )}

        {state.status !== 'loading' && state.status !== 'ready' && (
          <div
            role="alert"
            className="border-border bg-card flex flex-col items-center rounded-2xl border px-5 py-14 text-center"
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
            <section className="border-border bg-card rounded-2xl border p-5 sm:p-7">
              <h2 className="text-2xl font-bold break-words text-slate-900 sm:text-3xl">
                {state.data.facility.name}
              </h2>
              <p className="mt-2 text-sm break-words text-slate-500">
                {state.data.facility.batchName}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {statusLabels.map((label) => {
                  const field = fields.find((item) => item.label === label);
                  return (
                    field && (
                      <span
                        key={label}
                        className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-medium"
                      >
                        {label}: {field.value || '—'}
                      </span>
                    )
                  );
                })}
              </div>
              <div className="mt-5 space-y-3">
                {keyFields.map(({ label, icon: Icon }) => {
                  const field = fields.find((item) => item.label === label);
                  return (
                    field && (
                      <div
                        key={label}
                        className="flex items-start gap-3 text-sm"
                      >
                        <Icon
                          size={17}
                          className="text-primary mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <p className="min-w-0 break-words text-slate-900">
                          <span className="text-slate-500">{label}: </span>
                          <span
                            className={
                              field.value && field.value !== '—'
                                ? 'whitespace-pre-wrap'
                                : 'text-slate-400'
                            }
                          >
                            {field.value || '—'}
                          </span>
                        </p>
                      </div>
                    )
                  );
                })}
              </div>
            </section>

            <section className="border-border bg-card rounded-2xl border p-5 sm:p-7">
              <h2 className="text-lg font-semibold text-slate-900">
                Thông tin chi tiết
              </h2>
              <dl className="mt-4 grid grid-cols-1 gap-x-8 lg:grid-cols-2">
                {detailFields.map(({ label, value }, index) => (
                  <div
                    key={index}
                    className="border-border border-b py-3 last:border-b-0 sm:flex sm:gap-4"
                  >
                    <dt className="text-sm text-slate-500 sm:w-2/5 sm:shrink-0">
                      {label}
                    </dt>
                    <dd
                      className={`mt-1 min-w-0 text-sm break-words whitespace-pre-wrap sm:mt-0 ${value && value !== '—' ? 'text-slate-900' : 'text-slate-400'}`}
                    >
                      {value || '—'}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {state.data.plans.length > 0 && (
              <section className="border-border bg-card rounded-2xl border p-5 sm:p-7">
                <div className="mb-5 flex items-center gap-2">
                  <Images
                    size={20}
                    className="text-primary"
                    aria-hidden="true"
                  />
                  <h2 className="text-lg font-semibold text-slate-900">
                    Sơ đồ mặt bằng
                  </h2>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {state.data.plans.length}
                  </span>
                </div>
                <SharedPlanGallery token={token} plans={state.data.plans} />
              </section>
            )}

            <footer className="text-muted-foreground pb-2 text-center text-xs">
              {state.data.expiresAt
                ? `Link có hiệu lực đến ${formatShareTime(state.data.expiresAt)}`
                : 'Link không giới hạn thời gian'}
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
