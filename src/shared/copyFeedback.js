// @ts-check
import { createOwnedTimer } from '@shelamkoff/rector-model/shared/ownedTimer.js'

/** Own the transient success feedback for a single copy control.
 * @param {Pick<Window, 'setTimeout' | 'clearTimeout'>} host
 * @param {()=>boolean} owns
 * @param {(active:boolean)=>void} setFeedback
 * @param {number} delay
 */
export function createCopyFeedback(host, owns, setFeedback, delay) {
  const timer = createOwnedTimer(host, owns, () => setFeedback(false), delay)
  return {
    show() {
      timer.restart(() => setFeedback(true))
    },
    clear() {
      if (timer.clear()) setFeedback(false)
    },
    destroy: timer.destroy,
  }
}
