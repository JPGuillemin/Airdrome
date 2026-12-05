// stereoWidth.js
//
// Mid/side stereo width stage built from native Web Audio nodes.
// The width factor is a source constant: the player exposes only an on/off
// toggle, not a slider.

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/**
 * Side-signal gain. 1 keeps the original stereo image, values below 1 narrow
 * it, values above 1 widen it.
 *
 * Values above 1 can raise peaks above 0 dBFS. The stage is inserted before
 * the normalizer so the latter can absorb some of the extra headroom.
 */
export var STEREO_WIDTH = 1.80

/** Ramp duration used when the stage is toggled, in seconds. */
var RAMP_TIME = 0.03

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} StereoWidthStage
 * @property {GainNode} input
 * @property {ChannelMergerNode} output
 * @property {Function} setEnabled
 * @property {Function} isEnabled
 * @property {Function} setWidth
 * @property {Function} dispose
 */

/**
 * Create a mid/side stereo width stage.
 *
 * The matrix is:
 *   L' = ((1 + w) / 2) * L + ((1 - w) / 2) * R
 *   R' = ((1 - w) / 2) * L + ((1 + w) / 2) * R
 *
 * @param {AudioContext} context
 * @param {Object} [options]
 * @param {number} [options.width] - Side gain, defaults to STEREO_WIDTH.
 * @param {boolean} [options.enabled] - Start with the stage active.
 * @returns {StereoWidthStage}
 */
export function createStereoWidth(context, options) {
  var settings = options || {}
  var width = settings.width != null ? settings.width : STEREO_WIDTH
  var enabled = settings.enabled === true

  var splitter = context.createChannelSplitter(2)
  var merger = context.createChannelMerger(2)
  var input = context.createGain()
  var gainLL = context.createGain()
  var gainRL = context.createGain()
  var gainLR = context.createGain()
  var gainRR = context.createGain()

  // Force a stereo input so a mono source is duplicated instead of leaving
  // the right splitter output silent.
  input.channelCount = 2
  input.channelCountMode = 'explicit'
  input.channelInterpretation = 'speakers'
  input.connect(splitter)

  splitter.connect(gainLL, 0)
  splitter.connect(gainLR, 0)
  splitter.connect(gainRL, 1)
  splitter.connect(gainRR, 1)

  gainLL.connect(merger, 0, 0)
  gainRL.connect(merger, 0, 0)
  gainLR.connect(merger, 0, 1)
  gainRR.connect(merger, 0, 1)

  /**
   * Target matrix gains for the current enabled/width state.
   *
   * @returns {Object}
   */
  function matrix() {
    if (!enabled) {
      return { ll: 1, rl: 0, lr: 0, rr: 1 }
    }

    var half = (1 + width) / 2
    var cross = (1 - width) / 2

    return { ll: half, rl: cross, lr: cross, rr: half }
  }

  /**
   * Apply the matrix to the four gain nodes.
   *
   * @param {boolean} [immediate] - Set values without ramping.
   * @returns {void}
   */
  function apply(immediate) {
    var target = matrix()
    var gains = [
      [gainLL, target.ll],
      [gainRL, target.rl],
      [gainLR, target.lr],
      [gainRR, target.rr]
    ]

    for (var i = 0; i < gains.length; i++) {
      var param = gains[i][0].gain
      var value = gains[i][1]

      if (immediate) {
        param.value = value
        continue
      }

      var now = context.currentTime
      param.cancelScheduledValues(now)
      param.setValueAtTime(param.value, now)
      param.linearRampToValueAtTime(value, now + RAMP_TIME)
    }
  }

  /**
   * Enable or bypass the stage.
   *
   * @param {boolean} value
   * @returns {void}
   */
  function setEnabled(value) {
    enabled = value === true
    apply(false)
  }

  /**
   * Return whether the stage is active.
   *
   * @returns {boolean}
   */
  function isEnabled() {
    return enabled
  }

  /**
   * Change the side gain. Values are clamped to [0, 4].
   *
   * @param {number} value
   * @returns {void}
   */
  function setWidth(value) {
    if (!isFinite(value)) {
      return
    }

    width = Math.max(0, Math.min(4, value))
    apply(false)
  }

  /** Disconnect every node in the stage. */
  function dispose() {
    input.disconnect()
    splitter.disconnect()
    gainLL.disconnect()
    gainRL.disconnect()
    gainLR.disconnect()
    gainRR.disconnect()
    merger.disconnect()
  }

  apply(true)

  return {
    input: input,
    output: merger,
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    setWidth: setWidth,
    dispose: dispose
  }
}
