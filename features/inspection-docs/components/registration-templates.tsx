'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, FilePenLine, RotateCcw, Upload } from 'lucide-react';
import { downloadWord } from '@/features/daily-word/daily-word-download';
import { RouteConstant } from '@/shared/constants/route.constant';
import { AppError } from '@/shared/errors/app-error';
import { useResource } from '@/shared/hooks/use-resource';
import { useToast } from '@/shared/toast/use-toast';
import { Badge } from '@/shared/ui/badge';
import { ConfirmModal } from '@/shared/ui/confirm-modal';
import { DataTable } from '@/shared/ui/data-table';
import { RowAction } from '@/shared/ui/row-action';
import { inspectionDocsApi } from '../inspection-docs.api';
import { templateKindLabels } from '../template-kinds';
import type { RegistrationTemplate, TemplateKind } from '../types';

const uploadTime = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export default function RegistrationTemplates() {
  const templates = useResource(
    'inspection-docs-templates',
    inspectionDocsApi.getTemplates,
  );
  const toast = useToast();
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploadKind, setUploadKind] = useState<TemplateKind>('thong_bao');
  const [resetting, setResetting] = useState<RegistrationTemplate | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>, message?: string) {
    setBusy(true);
    setError('');
    try {
      await action();
      if (message) toast.success({ message });
    } catch (error) {
      setError(
        (error instanceof AppError && error.subErrorMessage) ||
          'Không thể thực hiện thao tác. Vui lòng thử lại.',
      );
    } finally {
      setBusy(false);
    }
  }

  function upload(file: File) {
    if (!/\.docx$/i.test(file.name) || file.size > 5 * 1024 * 1024) {
      toast.error({ message: 'Chọn file .docx có dung lượng tối đa 5 MB.' });
      return;
    }
    void run(async () => {
      await inspectionDocsApi.uploadTemplate(uploadKind, file);
      templates.retry();
    }, 'Đã thay mẫu.');
  }

  return (
    <div className="space-y-3">
      {templates.error && (
        <p role="alert" className="text-destructive text-sm">
          Không tải được danh sách mẫu.{' '}
          <button type="button" onClick={templates.retry} className="underline">
            Thử lại
          </button>
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <input
        ref={fileInput}
        type="file"
        accept=".docx"
        hidden
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) upload(file);
        }}
      />
      <DataTable<RegistrationTemplate>
        tableId="inspection-doc-templates"
        data={templates.data ?? []}
        loading={templates.loading}
        getRowId={(row) => row.kind}
        emptyMessage="Chưa có mẫu nào."
        columns={[
          {
            id: 'kind',
            header: 'Mẫu',
            width: '140px',
            cell: (row) => (
              <p className="font-medium">{templateKindLabels[row.kind]}</p>
            ),
          },
          {
            id: 'fileName',
            header: 'Tên file',
            width: '280px',
            cell: (row) => <p className="wrap-anywhere">{row.fileName}</p>,
          },
          {
            id: 'uploadedAt',
            header: 'Cập nhật',
            width: '160px',
            cell: (row) =>
              row.isDefault || !row.uploadedAt ? (
                <Badge>Mặc định</Badge>
              ) : (
                uploadTime.format(new Date(row.uploadedAt))
              ),
          },
          {
            id: 'actions',
            header: 'Thao tác',
            width: '130px',
            hideable: false,
            cell: (row) => (
              <div className="flex gap-1">
                <RowAction
                  icon={FilePenLine}
                  label="Xem / sửa chữ"
                  onClick={() =>
                    router.push(
                      `${RouteConstant.dashboard.settings.inspectionDocs}/${row.kind}`,
                    )
                  }
                />
                <RowAction
                  icon={Download}
                  label="Tải về"
                  tone="primary"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      downloadWord(
                        await inspectionDocsApi.downloadTemplate(row.kind),
                        row.fileName,
                      );
                    })
                  }
                />
                <RowAction
                  icon={Upload}
                  label="Thay mẫu"
                  tone="primary"
                  disabled={busy}
                  onClick={() => {
                    setUploadKind(row.kind);
                    fileInput.current?.click();
                  }}
                />
                <RowAction
                  icon={RotateCcw}
                  label="Khôi phục mặc định"
                  tone="warning"
                  disabled={busy || row.isDefault}
                  onClick={() => setResetting(row)}
                />
              </div>
            ),
          },
        ]}
      />
      <ConfirmModal
        open={Boolean(resetting)}
        title="Khôi phục mẫu mặc định"
        confirmLabel="Khôi phục"
        loadingLabel="Đang xử lý..."
        isLoading={busy}
        onClose={() => setResetting(null)}
        onConfirm={() => {
          if (!resetting) return;
          void run(async () => {
            await inspectionDocsApi.resetTemplate(resetting.kind);
            templates.retry();
          }, 'Đã khôi phục mẫu mặc định.').then(() => setResetting(null));
        }}
      >
        Mẫu <strong>{resetting && templateKindLabels[resetting.kind]}</strong>{' '}
        đang dùng sẽ được thay bằng mẫu mặc định.
      </ConfirmModal>
    </div>
  );
}
