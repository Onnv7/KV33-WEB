'use client';

import { FilePenLine, FileSpreadsheet } from 'lucide-react';

import { ModalTabs } from '@/components/ui/modal-tabs';

import { ManualCreateTab } from './manual-create-tab';
import { ExcelCreateTab } from './excel-create-tab';

type CreateFacilityModalProps = {
  batchId: string;
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
};

export function CreateFacilityModal({
  batchId,
  open,
  onClose,
  onCreated,
}: CreateFacilityModalProps) {
  const tabs = [
    {
      key: 'manual',
      label: 'Tạo thủ công',
      icon: <FilePenLine size={16} />,
      content: <ManualCreateTab batchId={batchId} onCreated={onCreated} />,
    },
    {
      key: 'excel',
      label: 'Tạo bằng Excel',
      icon: <FileSpreadsheet size={16} />,
      content: <ExcelCreateTab batchId={batchId} onCreated={onCreated} />,
    },
  ];

  return (
    <ModalTabs
      open={open}
      onClose={onClose}
      title="Tạo cơ sở mới"
      tabs={tabs}
      defaultTab="manual"
      maxWidth="max-w-6xl"
    />
  );
}
