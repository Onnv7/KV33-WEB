const labelClass = 'text-foreground block text-sm font-medium';

type FieldProps = {
  label: string;
  htmlFor?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
};
function RequiredMark() {
  return <span className="ml-1 text-red-500">*</span>;
}

export function FieldTitleForm({
  label,
  htmlFor,
  error,
  required,
  children,
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {required && <RequiredMark />}
      </label>

      {children}

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function FieldGroupTitleForm({
  label,
  required,
  children,
}: Pick<FieldProps, 'label' | 'required' | 'children'>) {
  return (
    <fieldset className="min-w-0">
      <legend className={`${labelClass} mb-1.5`}>
        {label}
        {required && <RequiredMark />}
      </legend>
      {children}
    </fieldset>
  );
}
