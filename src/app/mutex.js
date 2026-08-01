/**
 * Minimal async mutex used to make sure only one token-refresh request is in flight
 * at a time (avoids the classic "10 parallel 401s trigger 10 refreshes" problem).
 */
export class Mutex {
  constructor() {
    this._locked = false
    this._acquirers = []
    this._unlockWaiters = []
  }

  isLocked() {
    return this._locked
  }

  acquire() {
    if (!this._locked) {
      this._locked = true
      return Promise.resolve(() => this._release())
    }
    return new Promise((resolve) => {
      this._acquirers.push(() => {
        this._locked = true
        resolve(() => this._release())
      })
    })
  }

  waitForUnlock() {
    if (!this._locked) return Promise.resolve()
    return new Promise((resolve) => this._unlockWaiters.push(resolve))
  }

  _release() {
    this._locked = false

    const waiters = this._unlockWaiters
    this._unlockWaiters = []
    waiters.forEach((resolve) => resolve())

    const next = this._acquirers.shift()
    if (next) next()
  }
}
