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
export var STEREO_WIDTH = 2.1

/**
 * High-shelf cut applied to the side signal.
 *
 * The side channel tends to carry the brightest content (cymbals, reverb,
 * room reflections), so boosting it also boosts the highs. Pulling the top
 * of the side signal down keeps the width effect without brightening the mix.
 */
export var SIDE_HIGH_SHELF_FREQ = 8000

/** Side high-shelf gain, in dB. */
export var SIDE_HIGH_SHELF_GAIN = -3

/**
 * Wet-path limiter settings.
 *
 * The widened signal can exceed 0 dBFS on dense material. A DynamicsCompressor
 * with a hard knee and a high ratio acts as a brickwall limiter. It is placed
 * on the wet path only, so the bypass (dry) path stays transparent.
 */
export var LIMITER_THRESHOLD = -1.5
export var LIMITER_KNEE = 0
export var LIMITER_RATIO = 20
export var LIMITER_ATTACK = 0.001
export var LIMITER_RELEASE = 0.1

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
 * The side signal is high-shelved before being scaled by `STEREO_WIDTH`,
 * which keeps the effect from sounding brighter than the original.
 *
 * When disabled the stage is bypassed (dry passthrough), so the output is
 * sample-equivalent to the input.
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

  // Dry path
  var dryL = context.createGain()
  var dryR = context.createGain()

  // Wet path (mid/side)
  var midGainL = context.createGain()
  var midGainR = context.createGain()
  var midNode = context.createGain()
  var sideGainL = context.createGain()
  var sideGainR = context.createGain()
  var sideNode = context.createGain()
  var sideFilter = context.createBiquadFilter()
  var sideWidth = context.createGain()
  var sideMinus = context.createGain()
  var wetL = context.createGain()
  var wetR = context.createGain()
  var wetMerger = context.createChannelMerger(2)
  var limiter = context.createDynamicsCompressor()
  var wetSplit = context.createChannelSplitter(2)

  limiter.threshold.value = LIMITER_THRESHOLD
  limiter.knee.value = LIMITER_KNEE
  limiter.ratio.value = LIMITER_RATIO
  limiter.attack.value = LIMITER_ATTACK
  limiter.release.value = LIMITER_RELEASE

  // Force a stereo input so a mono source is duplicated instead of leaving
  // the right splitter output silent.
  input.channelCount = 2
  input.channelCountMode = 'explicit'
  input.channelInterpretation = 'speakers'
  input.connect(splitter)

  // Dry path: straight through to the output.
  splitter.connect(dryL, 0)
  splitter.connect(dryR, 1)
  dryL.connect(merger, 0, 0)
  dryR.connect(merger, 0, 1)

  // Mid = (L + R) / 2
  midGainL.gain.value = 0.5
  midGainR.gain.value = 0.5
  splitter.connect(midGainL, 0)
  splitter.connect(midGainR, 1)
  midGainL.connect(midNode)
  midGainR.connect(midNode)

  // Side = (L - R) / 2
  sideGainL.gain.value = 0.5
  sideGainR.gain.value = -0.5
  splitter.connect(sideGainL, 0)
  splitter.connect(sideGainR, 1)
  sideGainL.connect(sideNode)
  sideGainR.connect(sideNode)

  // Tame the side signal's highs so the effect does not sound brighter.
  sideFilter.type = 'highshelf'
  sideFilter.frequency.value = SIDE_HIGH_SHELF_FREQ
  sideFilter.gain.value = SIDE_HIGH_SHELF_GAIN
  sideNode.connect(sideFilter)

  sideFilter.connect(sideWidth)
  sideWidth.gain.value = width

  sideMinus.gain.value = -1
  sideWidth.connect(sideMinus)

  // L' = M + w*S, R' = M - w*S
  midNode.connect(wetL)
  sideWidth.connect(wetL)
  midNode.connect(wetR)
  sideMinus.connect(wetR)
  wetL.connect(wetMerger, 0, 0)
  wetR.connect(wetMerger, 0, 1)
  wetMerger.connect(limiter)
  limiter.connect(wetSplit)
  wetSplit.connect(merger, 0, 0)
  wetSplit.connect(merger, 1, 1)

  /**
   * Ramp an AudioParam to a target value.
   *
   * @param {AudioParam} param
   * @param {number} value
   * @param {boolean} immediate
   * @returns {void}
   */
  function ramp(param, value, immediate) {
    if (immediate) {
      param.value = value
      return
    }

    var now = context.currentTime
    param.cancelScheduledValues(now)
    param.setValueAtTime(param.value, now)
    param.linearRampToValueAtTime(value, now + RAMP_TIME)
  }

  /**
   * Apply the current enabled state.
   *
   * @param {boolean} [immediate] - Set values without ramping.
   * @returns {void}
   */
  function apply(immediate) {
    var dry = enabled ? 0 : 1
    var wet = enabled ? 1 : 0

    ramp(dryL.gain, dry, immediate)
    ramp(dryR.gain, dry, immediate)
    ramp(wetL.gain, wet, immediate)
    ramp(wetR.gain, wet, immediate)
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
    ramp(sideWidth.gain, width, false)
  }

  /** Disconnect every node in the stage. */
  function dispose() {
    input.disconnect()
    splitter.disconnect()
    dryL.disconnect()
    dryR.disconnect()
    midGainL.disconnect()
    midGainR.disconnect()
    midNode.disconnect()
    sideGainL.disconnect()
    sideGainR.disconnect()
    sideNode.disconnect()
    sideFilter.disconnect()
    sideWidth.disconnect()
    sideMinus.disconnect()
    wetL.disconnect()
    wetR.disconnect()
    wetMerger.disconnect()
    limiter.disconnect()
    wetSplit.disconnect()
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
