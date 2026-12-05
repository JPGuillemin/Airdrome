// shared/streamQuality.js
//
// Preferred stream bitrate, shared by the settings UI and the API URL builder.

import { ref } from 'vue'

var STORAGE_KEY = 'streamQuality'

/** Bitrates offered by the settings dialog. */
export var STREAM_BITRATES = [64, 96, 132, 192]

/**
 * Normalize legacy/custom values to the supported bitrates.
 *
 * @param {number} value
 * @returns {number}
 */
export function normalizeStreamQuality(value) {
  if (!Number.isFinite(value) || value <= 0) {
    return 132
  }

  // Migrate the bitrates used by the previous settings menu.
  if (value === 92) {
    return 96
  }

  if (value === 128) {
    return 132
  }

  if (value === 256) {
    return 192
  }

  return value
}

/** Selected bitrate in kbps (1000 = original/raw). */
export var streamQuality = ref(
  normalizeStreamQuality(Number(localStorage.getItem(STORAGE_KEY)))
)

/**
 * Change the preferred stream bitrate and persist it.
 *
 * @param {number} value
 * @returns {void}
 */
export function setStreamQuality(value) {
  var normalized = normalizeStreamQuality(value)

  streamQuality.value = normalized
  localStorage.setItem(STORAGE_KEY, String(normalized))
}
