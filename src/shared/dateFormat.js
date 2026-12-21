// shared/dateFormat.js
//
// Automatic date formatting for library metadata (browser locale).

/**
 * Format a date value for display using the browser locale.
 *
 * @param {string|number|Date} value
 * @returns {string}
 */
export function formatDate(value) {
  if (value === undefined || value === null || value === '') {
    return ''
  }

  var date = value instanceof Date ? value : new Date(value)

  if (isNaN(date.getTime())) {
    return ''
  }

  try {
    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date)
  } catch (error) {
    return date.toLocaleDateString()
  }
}
