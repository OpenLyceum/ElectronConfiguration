/**
 * Localized electron counts ("1 electron", "6 electrons"). Zero has its own string because French uses the
 * singular for it.
 */
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";

/** The strings fillElectronCount reads; list them as dependencies so text follows the locale. */
export const electronCountProperties = () => {
  const s = StringManager.getInstance().getCommonStrings().electronCount;
  return [s.zeroStringProperty, s.oneStringProperty, s.otherStringProperty] as const;
};

export function fillElectronCount(count: number): string {
  const [zero, one, other] = electronCountProperties();
  return StringUtils.fillIn((count === 0 ? zero : count === 1 ? one : other).value, { count });
}
