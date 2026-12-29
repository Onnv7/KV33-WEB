import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Input from '@/shared/ui/text-input';
import { PlanThumbnail } from './facility-plan-image';
import { PLAN_CAPTION_LIMIT } from './facility-plan-rules';
import type { FacilityPlan } from './facility-plans.api';

export const planButton =
  'border-border hover:bg-muted inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50';

interface PlanCardProps {
  plan: FacilityPlan;
  facilityId: string;
  batchId: string;
  number: number;
  onOpen: () => void;
}

export function PlanCard({
  plan,
  facilityId,
  batchId,
  number,
  onOpen,
}: PlanCardProps) {
  return (
    <>
      <PlanThumbnail
        facilityId={facilityId}
        batchId={batchId}
        plan={plan}
        number={number}
        onOpen={onOpen}
      />
      {plan.caption && (
        <p className="text-foreground mt-2 text-sm break-words whitespace-pre-wrap">
          {plan.caption}
        </p>
      )}
    </>
  );
}

export function SortablePlanCard({
  disabled,
  onSaveCaption,
  onDelete,
  ...card
}: PlanCardProps & {
  disabled: boolean;
  onSaveCaption: (caption: string) => Promise<boolean>;
  onDelete: () => Promise<boolean>;
}) {
  const { plan, number } = card;
  const [caption, setCaption] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: plan.id,
    disabled,
    attributes: { roleDescription: 'ảnh có thể sắp xếp' },
  });

  const saveCaption = async () => {
    if (caption !== null && (await onSaveCaption(caption))) setCaption(null);
  };

  return (
    <li
      ref={setNodeRef}
      className="border-border bg-card min-w-0 rounded-xl border p-2"
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined,
        position: 'relative',
      }}
    >
      <PlanCard {...card} />
      <div className="mt-2 flex flex-wrap gap-1">
        <button
          ref={setActivatorNodeRef}
          type="button"
          className={`${planButton} cursor-grab touch-none`}
          disabled={disabled}
          {...attributes}
          {...listeners}
          aria-label={`Đổi vị trí ảnh ${number}`}
        >
          <GripVertical size={16} />
        </button>
        <button
          type="button"
          className={planButton}
          disabled={disabled || confirmDelete || caption !== null}
          aria-label={`Sửa chú thích ảnh ${number}`}
          onClick={() => setCaption(plan.caption ?? '')}
        >
          <Pencil size={16} />
        </button>
        <button
          type="button"
          className={`${planButton} text-red-600 dark:text-red-400`}
          disabled={disabled || confirmDelete || caption !== null}
          aria-label={`Xóa ảnh ${number}`}
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 size={16} />
        </button>
      </div>
      {caption !== null && (
        <div className="mt-2 space-y-2">
          <Input
            aria-label={`Chú thích ảnh ${number}`}
            helperText={`${Array.from(caption).length}/${PLAN_CAPTION_LIMIT} ký tự`}
            value={caption}
            disabled={disabled}
            onChange={(event) => setCaption(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void saveCaption();
              }
            }}
          />
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              className={planButton}
              disabled={disabled}
              onClick={saveCaption}
            >
              Lưu chú thích
            </button>
            <button
              type="button"
              className={planButton}
              disabled={disabled}
              onClick={() => setCaption(null)}
            >
              Hủy
            </button>
          </div>
        </div>
      )}
      {confirmDelete && (
        <div className="mt-2 space-y-2">
          <p className="text-sm">Bạn có chắc chắn muốn xóa ảnh này?</p>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              className={`${planButton} text-red-600 dark:text-red-400`}
              disabled={disabled}
              onClick={async () => {
                if (await onDelete()) setConfirmDelete(false);
              }}
            >
              Xóa ảnh
            </button>
            <button
              type="button"
              className={planButton}
              disabled={disabled}
              onClick={() => setConfirmDelete(false)}
            >
              Hủy
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
