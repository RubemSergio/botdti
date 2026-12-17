// Read before main.tsx's first-paint writes: applySkin stamps botdti-skin on every boot.
const PRIOR_RUN_KEYS = ["botdti-skin", "botdti-installed", "botdti-email-gate", "botdti-drafts", "botdti-show-threads"];

export function hasPriorRun(store: Pick<Storage, "getItem"> | undefined): boolean {
  try {
    return PRIOR_RUN_KEYS.some((key) => store?.getItem(key) != null);
  } catch {
    return false;
  }
}
