'use client';

import { useState, type ReactNode } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { notifyApi } from '../notify.api';
import type { NotifyLink } from '../types/notify.types';
import { BotCommands } from './bot-commands';
import { ConfigurationLeaveGuard } from './configuration-leave-guard';
import { LinkedAccounts } from './linked-accounts';
import { MessageTemplates } from './message-templates';
import { NotifyLogs } from './notify-logs';
import { SegmentedTabs } from './segmented-tabs';

const tabs = [
  { value: 'commands', label: 'Lệnh bot' },
  { value: 'links', label: 'Người liên kết' },
  { value: 'templates', label: 'Mẫu nhắc' },
  { value: 'logs', label: 'Nhật ký' },
] as const;

type Tab = (typeof tabs)[number]['value'];

export default function ZaloConfiguration() {
  const resource = useResource('zalo-links', notifyApi.getLinks);
  const [changes, setChanges] = useState<Record<string, NotifyLink | null>>({});
  const [logRevision, setLogRevision] = useState(0);
  const [tab, setTab] = useState<Tab>('commands');
  const [visited, setVisited] = useState<Tab[]>(['commands']);
  const links = (resource.data ?? []).flatMap((link) => {
    const next = changes[link.id];
    return next === null ? [] : [next ?? link];
  });

  const panels: Record<Tab, ReactNode> = {
    commands: <BotCommands links={links} />,
    links: (
      <LinkedAccounts
        links={links}
        loading={resource.loading}
        error={resource.error}
        retry={resource.retry}
        onSaved={(link) =>
          setChanges((current) => ({ ...current, [link.id]: link }))
        }
        onRemoved={(id) =>
          setChanges((current) => ({ ...current, [id]: null }))
        }
        onLogChanged={() => setLogRevision((current) => current + 1)}
      />
    ),
    templates: <MessageTemplates links={links} />,
    logs: <NotifyLogs revision={logRevision} />,
  };

  function open(next: Tab) {
    setTab(next);
    setVisited((current) =>
      current.includes(next) ? current : [...current, next],
    );
  }

  return (
    <ConfigurationLeaveGuard>
      <div className="space-y-3">
        <SegmentedTabs
          id="zalo-configuration"
          label="Cấu hình bot Zalo"
          tabs={[...tabs]}
          value={tab}
          onChange={open}
        />
        {tabs.map(({ value }) => (
          <div
            key={value}
            id={`zalo-configuration-panel-${value}`}
            role="tabpanel"
            aria-labelledby={`zalo-configuration-tab-${value}`}
            hidden={tab !== value}
          >
            {visited.includes(value) && panels[value]}
          </div>
        ))}
      </div>
    </ConfigurationLeaveGuard>
  );
}
