'use client';

import { useState } from 'react';
import { FilePenLine, FileSpreadsheet } from 'lucide-react';

import { ModalTabs } from '@/shared/ui/modal-tabs';

import { ManualCreateTab } from './manual-create-tab';
import { ExcelCreateTab } from './excel-create-tab';
import { FacilityOfficerPicker } from './facility-officer-picker';

type CreateFacilityModalProps = {
  batchId: string;
  isAdmin: boolean;
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
};

export function CreateFacilityModal({
  batchId,
  isAdmin,
  open,
  onClose,
  onCreated,
}: CreateFacilityModalProps) {
  const [officerId, setOfficerId] = useState('');
  const accountId = isAdmin ? officerId : undefined;

  function handleClose() {
    setOfficerId('');
    onClose();
  }

  const tabs = [
    {
      key: 'manual',
      label: 'Tạo thủ công',
      icon: <FilePenLine size={16} />,
      content: (
        <ManualCreateTab
          batchId={batchId}
          accountId={accountId}
          onCreated={onCreated}
        />
      ),
    },
    {
      key: 'excel',
      label: 'Tạo bằng Excel',
      icon: <FileSpreadsheet size={16} />,
      content: (
        <ExcelCreateTab
          batchId={batchId}
          accountId={accountId}
          onCreated={onCreated}
        />
      ),
    },
  ];

  return (
    <ModalTabs
      open={open}
      onClose={handleClose}
      title="Tạo cơ sở mới"
      tabs={tabs}
      header={
        isAdmin && (
          <FacilityOfficerPicker
            officerId={officerId}
            onChange={setOfficerId}
          />
        )
      }
      defaultTab="manual"
      maxWidth="max-w-6xl"
    />
  );
}
