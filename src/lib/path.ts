export function isWithinPath(value: string, base: string): boolean {
  return (
    value === base ||
    value.startsWith(`${base}/`) ||
    value.startsWith(`${base}?`)
  )
}
