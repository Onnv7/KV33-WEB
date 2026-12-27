'use client';

import { Fragment, type ComponentProps } from 'react';
import { SectionTitleForm } from '@/shared/ui/section-title-form';
import { editableColumns } from '../custom-values';
import { useColumnSections } from '../hooks/use-column-sections';
import type { ManagedTable } from '../types/table-column.types';
import { CustomValueFields } from './custom-value-fields';

type CustomValueSectionsProps = ComponentProps<typeof CustomValueFields> & {
  table: ManagedTable;
};

export function CustomValueSections({
  table,
  columns,
  ...fields
}: CustomValueSectionsProps) {
  const { sections } = useColumnSections(table, editableColumns(columns));

  return sections.map((section) => (
    <Fragment key={section.id}>
      <div className="border-border border-t" />
      <SectionTitleForm title={section.title}>
        <CustomValueFields {...fields} columns={section.columns} />
      </SectionTitleForm>
    </Fragment>
  ));
}

export function CustomValueGroups({
  table,
  columns,
  ...fields
}: CustomValueSectionsProps) {
  const { sections, grouped } = useColumnSections(
    table,
    editableColumns(columns),
  );

  return (
    <>
      {sections.map((section) =>
        grouped ? (
          <SectionTitleForm key={section.id} title={section.title}>
            <CustomValueFields {...fields} columns={section.columns} />
          </SectionTitleForm>
        ) : (
          <CustomValueFields
            key={section.id}
            {...fields}
            columns={section.columns}
          />
        ),
      )}
    </>
  );
}
