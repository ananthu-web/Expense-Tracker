/** ExpenseTrack logo mark (transparent background). */
export function Logo({ size = 38 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-mark.png" alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'contain' }} />;
}
