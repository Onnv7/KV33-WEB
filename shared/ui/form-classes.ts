const controlClass = (hasError?: boolean) =>
  `bg-background text-foreground placeholder:text-muted-foreground w-full rounded-lg border px-3 text-sm font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-70 ${
    hasError
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10'
      : 'border-border hover:border-primary/50'
  }`;

export const inputClass = (hasError?: boolean) =>
  `${controlClass(hasError)} h-10`;

export const textareaClass = (hasError?: boolean) =>
  `${controlClass(hasError)} block py-2`;

export const choiceClass = 'accent-primary h-4 w-4 shrink-0';
