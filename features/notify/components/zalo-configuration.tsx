'use client';

import { useState } from 'react';
import { useResource } from '@/shared/hooks/use-resource';
import { notifyApi } from '../notify.api';
import type { NotifyLink } from '../types/notify.types';
import { BotCommands } from './bot-commands';
import { ConfigurationLeaveGuard } from './configuration-leave-guard';
import { LinkedAccounts } from './linked-accounts';
import { MessageTemplates } from './message-templates';
import { NotifyLogs } from './notify-logs';

export default function ZaloConfiguration() {
  const resource = useResource('zalo-links', notifyApi.getLinks);
  const [changes, setChanges] = useState<Record<string, NotifyLink | null>>({});
  const [logRevision, setLogRevision] = useState(0);
  const links = (resource.data ?? []).flatMap((link) => {
    const next = changes[link.id];
    return next === null ? [] : [next ?? link];
  });

  return (
    <ConfigurationLeaveGuard>
      <div className="space-y-3">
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
        <MessageTemplates links={links} />
        <BotCommands links={links} />
        <NotifyLogs revision={logRevision} />
      </div>
    </ConfigurationLeaveGuard>
  );
}
