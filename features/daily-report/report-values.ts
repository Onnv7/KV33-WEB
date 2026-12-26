export function yesNo(value: boolean | null) {
  return value ? 'Có' : 'Không';
}

export function reportText(value?: string | null) {
  return value?.trim() ? value : 'Không';
}
