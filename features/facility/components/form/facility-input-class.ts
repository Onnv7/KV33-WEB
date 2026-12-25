export const inputClass = (hasError?: boolean) =>
  `bg-background text-foreground placeholder:text-muted-foreground h-10 w-full rounded-lg border px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 ${
    hasError
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10'
      : 'border-border hover:border-primary/50'
  }`;
