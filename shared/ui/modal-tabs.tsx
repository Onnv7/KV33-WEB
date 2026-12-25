import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Modal } from './modal';

type ModalTab = {
  key: string;
  label: string;
  icon?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

type ModalTabsProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  tabs: ModalTab[];
  header?: ReactNode;
  maxWidth?: string;
  defaultTab?: string;
  resetOnOpen?: boolean;
};

export function ModalTabs({
  open,
  onClose,
  title,
  tabs,
  header,
  maxWidth = 'max-w-4xl',
  defaultTab,
  resetOnOpen = true,
}: ModalTabsProps) {
  const initialTab = defaultTab ?? tabs[0]?.key ?? '';

  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (open && resetOnOpen) {
      // Preserve the post-render reset when the modal opens.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab(initialTab);
    }
  }, [open, resetOnOpen, initialTab]);
  const currentTab = tabs.find((tab) => tab.key === activeTab && !tab.disabled);

  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth={maxWidth}>
      <div className="space-y-5">
        {header}
        {/* Tabs navigation */}
        <div
          className="border-border relative flex gap-6 overflow-x-auto border-b"
          role="tablist"
          aria-label={title}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;

            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                disabled={tab.disabled}
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex shrink-0 items-center gap-2 py-3 text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.icon}
                {tab.label}

                <span
                  className={`bg-primary absolute right-0 bottom-0 left-0 h-0.5 rounded-full transition-transform duration-300 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className="relative min-w-0">
          {currentTab ? (
            <div
              key={currentTab.key}
              role="tabpanel"
              className="animate-in fade-in slide-in-from-right-2 duration-200"
            >
              {currentTab.content}
            </div>
          ) : (
            <div className="text-muted-foreground py-8 text-center text-sm">
              Không có nội dung hiển thị.
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
