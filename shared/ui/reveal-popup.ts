export function revealPopup(popup: HTMLDivElement | null) {
  popup?.scrollIntoView({ block: 'nearest' });
}
