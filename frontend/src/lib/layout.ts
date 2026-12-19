/** Height of the fixed header: status bar area + 56px bar. */
export const HEADER_H = 'calc(env(safe-area-inset-top, 0px) + 56px)';
/** Top padding screens use so content starts under the header. */
export const TOP_PAD = `calc(${HEADER_H} + 12px)`;
/** Bottom padding that clears the floating tab bar. */
export const BOTTOM_PAD = 'calc(env(safe-area-inset-bottom, 0px) + 120px)';
export const MAX_W = 430;
