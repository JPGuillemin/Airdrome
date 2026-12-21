// player/scrobbleQueue.js
//
// Durable queue for scrobbles that failed while offline, replayed once the
// connection comes back.

var STORAGE_KEY = 'airdrome.pendingScrobbles'
var MAX_PENDING = 200

function readQueue() {
  var raw = localStorage.getItem(STORAGE_KEY)

  if (!raw) {
    return []
  }

  try {
    var parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    return []
  }
}

function writeQueue(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch (error) {
    console.warn('[Scrobble] could not persist pending queue', error)
  }
}

/**
 * Add a track play to the pending scrobble queue.
 *
 * @param {string} trackId
 * @returns {void}
 */
export function enqueueScrobble(trackId) {
  if (!trackId) {
    return
  }

  var list = readQueue()

  list.push({
    trackId: trackId,
    at: Date.now()
  })

  if (list.length > MAX_PENDING) {
    list = list.slice(list.length - MAX_PENDING)
  }

  writeQueue(list)
}

/**
 * Number of plays waiting to be scrobbled.
 *
 * @returns {number}
 */
export function getPendingScrobbleCount() {
  return readQueue().length
}

var flushing = null

async function runFlush(api) {
  var list = readQueue()
  var sent = 0

  if (!navigator.onLine || !list.length) {
    return 0
  }

  while (list.length) {
    var entry = list[0]

    try {
      await api.scrobble(entry.trackId)
      list.shift()
      writeQueue(list)
      sent += 1
    } catch (error) {
      // A server-side rejection will never succeed later: drop it so one bad
      // entry cannot block the whole queue.
      if (error && error.name === 'SubsonicError') {
        list.shift()
        writeQueue(list)
        continue
      }

      break
    }
  }

  return sent
}

/**
 * Replay pending scrobbles when online. Concurrent calls share one promise.
 *
 * @param {Object} api
 * @returns {Promise<number>}
 */
export function flushPendingScrobbles(api) {
  if (flushing) {
    return flushing
  }

  flushing = runFlush(api).then(function(result) {
    flushing = null
    return result
  }, function(error) {
    flushing = null
    throw error
  })

  return flushing
}
