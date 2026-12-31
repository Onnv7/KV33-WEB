'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import {
  filterPanel,
  LoadError,
  primaryButton,
  secondaryButton,
} from '@/features/daily-report/components/report-controls';
import { previousTime } from '@/features/daily-word/components/template-settings-header';
import { WordTextSaveBar } from '@/features/daily-word/components/word-text-save-bar';
import { useWordActions } from '@/features/daily-word/use-word-actions';
import {
  changeDraft,
  type TextDrafts,
} from '@/features/daily-word/word-text-drafts';
import { RouteConstant } from '@/shared/constants/route.constant';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { useResource } from '@/shared/hooks/use-resource';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import { inspectionDocsApi } from '../inspection-docs.api';
import { templateKindLabels } from '../template-kinds';
import type { RegistrationTemplateOutline, TemplateKind } from '../types';
import { TemplateOutline } from './template-outline';

const savedMessage = 'Đã lưu chữ đã sửa.';

export default function TemplateTextEditor({ kind }: { kind: TemplateKind }) {
  const resource = useResource(`inspection-docs-outline-${kind}`, () =>
    inspectionDocsApi.getOutline(kind),
  );
  const [saved, setSaved] = useState<RegistrationTemplateOutline>();
  const [textDrafts, setTextDrafts] = useState<TextDrafts | null>(null);
  const [restoring, setRestoring] = useState(false);
  const { busy, error, clearError, run } = useWordActions();
  const textEdits = Object.values(textDrafts ?? {});
  const dirty = textEdits.length > 0;
  const leaveGuard = useLeaveGuard(dirty);
  const outline = saved ?? resource.data;

  function accept(next: RegistrationTemplateOutline) {
    setSaved(next);
    setTextDrafts(null);
  }

  async function saveText() {
    accept(await inspectionDocsApi.editText(kind, textEdits));
  }

  return (
    <div className="space-y-3">
      <Link
        href={RouteConstant.dashboard.settings.inspectionDocs}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Mẫu đăng ký kiểm tra
      </Link>
      <fieldset disabled={busy} className="min-w-0 space-y-3">
        <section className={`min-w-0 ${filterPanel}`} aria-label="Nội dung mẫu">
          <div className="flex flex-wrap items-center gap-2">
            <div className="mr-auto min-w-0">
              <h2 className="text-foreground text-sm font-semibold">
                Mẫu {templateKindLabels[kind]}
              </h2>
              <p
                className="text-muted-foreground text-xs wrap-anywhere"
                role="status"
              >
                {outline
                  ? outline.isDefault
                    ? `${outline.fileName} · Mẫu mặc định`
                    : outline.fileName
                  : resource.loading && 'Đang tải mẫu…'}
              </p>
            </div>
            {outline?.hasPrevious && (
              <button
                type="button"
                className={secondaryButton}
                onClick={() => {
                  clearError();
                  setRestoring(true);
                }}
              >
                Khôi phục bản trước
                {outline.previousUploadedAt &&
                  ` (${previousTime(outline.previousUploadedAt)})`}
              </button>
            )}
            <button
              type="button"
              className={textDrafts ? primaryButton : secondaryButton}
              aria-pressed={textDrafts !== null}
              disabled={textDrafts ? dirty : !outline?.blocks.length}
              title={dirty ? 'Bấm Lưu hoặc Hủy để thoát sửa chữ.' : undefined}
              onClick={() => {
                clearError();
                setTextDrafts((current) => (current ? null : {}));
              }}
            >
              Sửa chữ
            </button>
          </div>
          {resource.error && !outline && (
            <LoadError retry={resource.retry}>Không tải được mẫu.</LoadError>
          )}
          {outline && (
            <TemplateOutline
              blocks={outline.blocks}
              textDrafts={textDrafts}
              onTextChange={(edit) =>
                setTextDrafts(
                  (current) => current && changeDraft(current, edit),
                )
              }
            />
          )}
        </section>
        {textDrafts && (
          <WordTextSaveBar
            count={textEdits.length}
            busy={busy}
            error={restoring || leaveGuard.target ? undefined : error}
            onSave={() => void run(saveText, savedMessage)}
            onCancel={() => {
              clearError();
              setTextDrafts(null);
            }}
          />
        )}
      </fieldset>
      {!textDrafts && !restoring && error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <ConfirmModal
        open={restoring}
        title="Khôi phục bản trước"
        confirmLabel="Khôi phục"
        loadingLabel="Đang xử lý…"
        isLoading={busy}
        onConfirm={() =>
          void run(async () => {
            accept(await inspectionDocsApi.restoreTemplate(kind));
            setRestoring(false);
          }, 'Đã khôi phục bản trước.')
        }
        onClose={() => {
          clearError();
          setRestoring(false);
        }}
      >
        Khôi phục mẫu {templateKindLabels[kind]} về bản trước?
        {outline?.previousUploadedAt &&
          ` Bản trước lúc ${previousTime(outline.previousUploadedAt)}.`}
        {dirty && ' Thay đổi chưa lưu sẽ bị mất.'}
        {error && restoring && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </ConfirmModal>
      <LeaveGuardModal
        open={Boolean(leaveGuard.target)}
        busy={busy}
        error={leaveGuard.target ? error : undefined}
        onStay={() => {
          clearError();
          leaveGuard.stay();
        }}
        onDiscard={leaveGuard.leave}
        onSave={() =>
          void run(async () => {
            await saveText();
            leaveGuard.leave();
          }, savedMessage)
        }
      />
    </div>
  );
}
