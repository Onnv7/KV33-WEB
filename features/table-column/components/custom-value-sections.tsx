'use client';

import type { ComponentProps } from 'react';
import { editableColumns } from '../custom-values';
import { useColumnSections } from '../hooks/use-column-sections';
import type { ManagedTable } from '../types/table-column.types';
import { CustomValueFields } from './custom-value-fields';

type CustomValueSectionsProps = ComponentProps<typeof CustomValueFields> & {
  table: ManagedTable;
};

export function CustomValueCards({
  table,
  columns,
  ...fields
}: CustomValueSectionsProps) {
  const { sections } = useColumnSections(table, editableColumns(columns));

  return sections.map((section) => (
    <section
      key={section.id}
      className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5"
    >
      <h3 className="text-foreground text-sm font-semibold">{section.title}</h3>
      <CustomValueFields {...fields} columns={section.columns} />
    </section>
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
          <section key={section.id} className="space-y-2">
            <h4 className="text-foreground font-semibold">{section.title}</h4>
            <CustomValueFields {...fields} columns={section.columns} />
          </section>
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
