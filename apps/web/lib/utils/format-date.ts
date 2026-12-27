export function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString(undefined, { dateStyle: "medium" });
}
