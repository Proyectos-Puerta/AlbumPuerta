import { useEffect, useRef } from 'react'
import { celebrateCompletion } from '../services/celebration'

/**
 * Plays the completion confetti exactly when the album reaches 100%:
 * - while the album is on screen (debugUnlockAll, or a scan in another tab), on
 *   the false → true transition of `isCompleted`;
 * - on arrival from a scan that completed it (the album view mounts already
 *   complete), signalled by `completedOnArrival`.
 * Revisiting an already-complete album never re-triggers it.
 */
export function useCompletionCelebration(isCompleted: boolean, completedOnArrival: boolean): void {
  // null until the first effect run, so mount can be told apart from updates.
  // Refs survive StrictMode's simulated remount, so this fires only once.
  const previous = useRef<boolean | null>(null)

  useEffect(() => {
    const wasCompleted = previous.current
    previous.current = isCompleted

    const justCompleted = wasCompleted === null ? completedOnArrival : !wasCompleted && isCompleted
    if (justCompleted) void celebrateCompletion()
  }, [isCompleted, completedOnArrival])
}
