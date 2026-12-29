'use client';

import { useRef, useState } from 'react';
import { useDirtyClose } from '@/shared/hooks/use-dirty-close';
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
  const [dirty, setDirty] = useState(false);
  const pendingTab = useRef<HTMLButtonElement | null>(null);
  const switching = useRef(false);
  const accountId = isAdmin ? officerId : undefined;

  function handleClose() {
    if (pendingTab.current) {
      const tab = pendingTab.current;
      pendingTab.current = null;
      switching.current = true;
      setDirty(false);
      tab.click();
      switching.current = false;
      return;
    }
    setDirty(false);
    setOfficerId('');
    onClose();
  }

  const guard = useDirtyClose(open && dirty, handleClose);

  const tabs = [
    {
      key: 'manual',
      label: 'Tạo thủ công',
      icon: <FilePenLine size={16} />,
      content: (
        <ManualCreateTab
          batchId={batchId}
          accountId={accountId}
          onDirtyChange={setDirty}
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
          onDirtyChange={setDirty}
          onCreated={onCreated}
        />
      ),
    },
  ];

  return (
    <>
      <div
        onClickCapture={(event) => {
          const tab = (event.target as HTMLElement).closest<HTMLButtonElement>(
            '[role="tab"]',
          );
          if (
            !switching.current &&
            dirty &&
            tab &&
            tab.getAttribute('aria-selected') !== 'true'
          ) {
            event.stopPropagation();
            pendingTab.current = tab;
            guard.close();
          }
        }}
      >
        <ModalTabs
          open={open}
          onClose={() => {
            pendingTab.current = null;
            guard.close();
          }}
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
      </div>
      {guard.confirmation}
    </>
  );
}
