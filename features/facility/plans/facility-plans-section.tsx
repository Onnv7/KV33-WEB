import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Camera, Images, Plus } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { SectionCard } from '../components/view/view-facility-presentation';
import { compressFacilityPlan } from './compress-facility-plan';
import { PlanCard, planButton, SortablePlanCard } from './facility-plan-card';
import { FacilityPlanLightbox } from './facility-plan-lightbox';
import {
  canManageFacilityPlans,
  PLAN_IMAGE_LIMIT,
  validatePlanCaption,
  validatePlanFiles,
} from './facility-plan-rules';
import { facilityPlansApi, type FacilityPlan } from './facility-plans.api';

const gridClassName = 'grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4';

export function FacilityPlansSection({
  facilityId,
  batchId,
  mode,
  canUpdateFacility = false,
  disabled = false,
  onUsageChanged,
  onSortingChange,
}: {
  facilityId: string;
  batchId: string;
  mode: 'view' | 'update';
  canUpdateFacility?: boolean;
  disabled?: boolean;
  onUsageChanged?: () => void;
  onSortingChange?: (sorting: boolean) => void;
}) {
  const [plans, setPlans] = useState<FacilityPlan[]>();
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{
    current: number;
    total: number;
    percent: number | null;
  }>();
  const [activePlanId, setActivePlanId] = useState<string>();
  const filePicker = useRef<HTMLInputElement>(null);
  const cameraPicker = useRef<HTMLInputElement>(null);
  const mutationInFlight = useRef(false);
  const canManage = canManageFacilityPlans(mode, canUpdateFacility);
  const controlsDisabled = disabled || busy;
  const activeIndex = plans?.findIndex(({ id }) => id === activePlanId) ?? -1;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    let active = true;
    facilityPlansApi.list(facilityId, batchId).then(
      (items) => {
        if (active) setPlans(items);
      },
      () => {
        if (active) setLoadFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [facilityId, batchId, loadAttempt]);

  const mutate = async (operation: () => Promise<void>, message: string) => {
    if (!canManage || disabled || mutationInFlight.current) return false;
    mutationInFlight.current = true;
    setError(undefined);
    setBusy(true);
    try {
      await operation();
      return true;
    } catch {
      setError(message);
      return false;
    } finally {
      mutationInFlight.current = false;
      setBusy(false);
    }
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!plans || !files.length || !canManage || controlsDisabled) return;
    const validationError = validatePlanFiles(files, plans.length);
    if (validationError) {
      setError(validationError);
      return;
    }

    await mutate(async () => {
      let uploaded = 0;
      let failure: string | undefined;
      try {
        for (const [index, file] of files.entries()) {
          const item = { current: index + 1, total: files.length };
          setProgress({ ...item, percent: null });
          let compressed;
          try {
            compressed = await compressFacilityPlan(file);
          } catch (cause) {
            const message =
              cause instanceof Error ? cause.message : 'Không thể nén ảnh.';
            failure = `${file.name} — ${message}`;
            break;
          }
          setProgress({ ...item, percent: 0 });
          let plan;
          try {
            plan = await facilityPlansApi.upload(
              facilityId,
              batchId,
              compressed,
              (percent) => {
                setProgress({ ...item, percent });
              },
            );
          } catch {
            failure = `Không thể tải ảnh ${file.name} lên. Vui lòng kiểm tra quyền chỉnh sửa và giới hạn 10 ảnh của cơ sở.`;
            break;
          }
          uploaded++;
          setPlans((items) =>
            [...(items ?? []), plan].sort((a, b) => a.position - b.position),
          );
        }
        if (failure) {
          setError(
            uploaded
              ? `Đã tải lên ${uploaded}/${files.length} ảnh. ${failure}`
              : failure,
          );
        }
      } finally {
        setProgress(undefined);
        if (uploaded) onUsageChanged?.();
      }
    }, 'Không thể tải ảnh sơ đồ mặt bằng lên.');
  };

  const saveCaption = async (id: string, caption: string) => {
    const validationError = validatePlanCaption(caption);
    if (validationError) {
      setError(validationError);
      return false;
    }
    return mutate(async () => {
      const plan = await facilityPlansApi.updateCaption(
        facilityId,
        batchId,
        id,
        caption,
      );
      setPlans((items) => items?.map((item) => (item.id === id ? plan : item)));
    }, 'Không thể lưu chú thích.');
  };

  const removePlan = (id: string) =>
    mutate(async () => {
      await facilityPlansApi.remove(facilityId, batchId, id);
      setPlans((items) => items?.filter((item) => item.id !== id));
      onUsageChanged?.();
    }, 'Không thể xóa ảnh sơ đồ mặt bằng.');

  const reorder = ({ active, over }: DragEndEvent) => {
    onSortingChange?.(false);
    if (!plans || !over || active.id === over.id) return;
    const from = plans.findIndex(({ id }) => id === active.id);
    const to = plans.findIndex(({ id }) => id === over.id);
    if (from < 0 || to < 0) return;

    void mutate(async () => {
      const ids = arrayMove(plans, from, to).map(({ id }) => id);
      setPlans(await facilityPlansApi.reorder(facilityId, batchId, ids));
    }, 'Không thể lưu thứ tự ảnh.');
  };

  return (
    <SectionCard title="Sơ đồ mặt bằng" icon={Images}>
      {canManage && plans && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <input
              ref={filePicker}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={upload}
            />
            <input
              ref={cameraPicker}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={upload}
            />
            <button
              type="button"
              className={planButton}
              disabled={controlsDisabled || plans.length >= PLAN_IMAGE_LIMIT}
              onClick={() => filePicker.current?.click()}
            >
              <Plus size={16} />
              Thêm ảnh
            </button>
            <button
              type="button"
              className={`${planButton} pointer-fine:hidden`}
              disabled={controlsDisabled || plans.length >= PLAN_IMAGE_LIMIT}
              onClick={() => cameraPicker.current?.click()}
            >
              <Camera size={16} />
              Chụp ảnh
            </button>
            <span className="text-muted-foreground text-sm">
              {plans.length}/{PLAN_IMAGE_LIMIT} ảnh
            </span>
          </div>
          {progress && (
            <div className="mb-3 space-y-1" role="status">
              <p className="text-muted-foreground text-sm">
                {progress.percent === null ? 'Đang nén' : 'Đang tải lên'} ảnh{' '}
                {progress.current}/{progress.total}
                {progress.percent !== null && ` (${progress.percent}%)`}
              </p>
              <progress
                aria-label="Tiến độ tải ảnh"
                className="accent-primary w-full"
                max={100}
                value={progress.percent ?? undefined}
              />
            </div>
          )}
          {error && (
            <p
              className="mb-3 text-sm text-red-700 dark:text-red-400"
              role="alert"
            >
              {error}
            </p>
          )}
        </>
      )}
      {loadFailed ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <p role="alert">Không thể tải danh sách sơ đồ mặt bằng.</p>
          <button
            type="button"
            className={planButton}
            onClick={() => {
              setLoadFailed(false);
              setLoadAttempt((attempt) => attempt + 1);
            }}
          >
            Thử lại
          </button>
        </div>
      ) : !plans ? (
        <p className="text-muted-foreground text-sm" role="status">
          Đang tải sơ đồ mặt bằng...
        </p>
      ) : plans.length === 0 ? (
        <p className="text-muted-foreground text-sm">Chưa có sơ đồ mặt bằng.</p>
      ) : canManage ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={() => onSortingChange?.(true)}
          onDragCancel={() => onSortingChange?.(false)}
          onDragEnd={reorder}
          accessibility={{
            screenReaderInstructions: {
              draggable:
                'Nhấn dấu cách để chọn ảnh, dùng phím mũi tên để chuyển ảnh, rồi nhấn dấu cách để thả. Nhấn Escape để hủy.',
            },
            announcements: {
              onDragStart: () => 'Đã chọn ảnh để đổi vị trí.',
              onDragOver: ({ over }) =>
                over
                  ? `Vị trí ${plans.findIndex(({ id }) => id === over.id) + 1}.`
                  : 'Ngoài danh sách ảnh.',
              onDragEnd: ({ over }) =>
                over ? 'Đã thả ảnh.' : 'Ảnh vẫn ở vị trí cũ.',
              onDragCancel: () => 'Đã hủy đổi vị trí ảnh.',
            },
          }}
        >
          <SortableContext
            items={plans.map(({ id }) => id)}
            strategy={rectSortingStrategy}
          >
            <ul className={gridClassName}>
              {plans.map((plan, index) => (
                <SortablePlanCard
                  key={plan.id}
                  plan={plan}
                  facilityId={facilityId}
                  batchId={batchId}
                  number={index + 1}
                  disabled={controlsDisabled}
                  onOpen={() => setActivePlanId(plan.id)}
                  onSaveCaption={(caption) => saveCaption(plan.id, caption)}
                  onDelete={() => removePlan(plan.id)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : (
        <ul className={gridClassName}>
          {plans.map((plan, index) => (
            <li key={plan.id} className="min-w-0">
              <PlanCard
                plan={plan}
                facilityId={facilityId}
                batchId={batchId}
                number={index + 1}
                onOpen={() => setActivePlanId(plan.id)}
              />
            </li>
          ))}
        </ul>
      )}
      {plans && activeIndex >= 0 && (
        <FacilityPlanLightbox
          facilityId={facilityId}
          batchId={batchId}
          plans={plans}
          index={activeIndex}
          onNavigate={(index) => setActivePlanId(plans[index].id)}
          onClose={() => setActivePlanId(undefined)}
        />
      )}
    </SectionCard>
  );
}
