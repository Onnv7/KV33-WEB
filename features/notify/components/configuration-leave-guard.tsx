import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLeaveGuard } from '@/shared/hooks/use-leave-guard';
import { LeaveGuardModal } from '@/shared/ui/leave-guard-modal';
import { useNotifyAction } from '../use-notify-action';

type SaveDraft = () => Promise<boolean>;
type RegisterDraft = (save: SaveDraft) => () => void;

const DraftContext = createContext<RegisterDraft | null>(null);

export function useConfigurationDraft(dirty: boolean, save: SaveDraft) {
  const register = useContext(DraftContext);
  const latest = useRef(save);

  useEffect(() => {
    latest.current = save;
  }, [save]);

  useEffect(() => {
    if (dirty) return register?.(() => latest.current());
  }, [dirty, register]);
}

export function ConfigurationLeaveGuard({ children }: { children: ReactNode }) {
  const drafts = useRef(new Set<SaveDraft>());
  const [dirty, setDirty] = useState(false);
  const guard = useLeaveGuard(dirty);
  const action = useNotifyAction();

  const register = useCallback<RegisterDraft>((save) => {
    drafts.current.add(save);
    setDirty(true);
    return () => {
      drafts.current.delete(save);
      setDirty(drafts.current.size > 0);
    };
  }, []);

  async function saveAndLeave() {
    const pending = Array.from(drafts.current);
    let failed = false;
    const saved = await action.run(async () => {
      for (const save of pending) {
        if (!(await save())) failed = true;
      }
    }, 'Không lưu được thay đổi. Vui lòng thử lại.');
    if (!saved) return;
    if (failed) {
      action.setError(
        'Một số thay đổi chưa được lưu. Chọn Ở lại để kiểm tra nội dung.',
      );
      return;
    }
    guard.leave();
  }

  return (
    <DraftContext.Provider value={register}>
      {children}
      <LeaveGuardModal
        open={Boolean(guard.target)}
        busy={action.busy}
        error={action.error}
        onStay={() => {
          action.setError('');
          guard.stay();
        }}
        onDiscard={guard.leave}
        onSave={() => void saveAndLeave()}
      />
    </DraftContext.Provider>
  );
}
