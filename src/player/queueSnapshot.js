// player/queueSnapshot.js
//
// Local queue snapshot used as an offline fallback when the server queue
// cannot be fetched on startup.

var STORAGE_KEY = 'airdrome.queueSnapshot'

/**
 * Serialize and persist a queue snapshot.
 *
 * @param {Array} tracks
 * @param {number} index
 * @param {number} position
 * @returns {void}
 */
export function saveQueueSnapshot(tracks, index, position) {
  if (!Array.isArray(tracks)) {
    return
  }

  function write(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        tracks: list,
        index: index,
        position: position || 0,
        savedAt: Date.now()
      }))
      return true
    } catch (error) {
      return false
    }
  }

  if (write(tracks)) {
    return
  }

  // Too large for localStorage: keep a window around the current track.
  var center = index >= 0 ? index : 0
  var start = Math.max(0, center - 100)
  var trimmed = tracks.slice(start, start + 300)

  if (!write(trimmed)) {
    console.warn('[Queue] local snapshot could not be saved')
  }
}

/**
 * Load the persisted queue snapshot, or null when unavailable.
 *
 * @returns {{tracks: Array, index: number, position: number, savedAt: number}|null}
 */
export function loadQueueSnapshot() {
  var raw = localStorage.getItem(STORAGE_KEY)

  if (!raw) {
    return null
  }

  try {
    var parsed = JSON.parse(raw)

    if (!parsed || !Array.isArray(parsed.tracks) || !parsed.tracks.length) {
      return null
    }

    var index = Number(parsed.index)

    if (!Number.isFinite(index) || index < 0 || index >= parsed.tracks.length) {
      index = 0
    }

    return {
      tracks: parsed.tracks,
      index: index,
      position: Number(parsed.position) || 0,
      savedAt: Number(parsed.savedAt) || 0
    }
  } catch (error) {
    return null
  }
}

/**
 * Remove the persisted queue snapshot.
 *
 * @returns {void}
 */
export function clearQueueSnapshot() {
  localStorage.removeItem(STORAGE_KEY)
}
