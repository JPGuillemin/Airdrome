// SettingsDialog.vue
<template>
  <div>
    <div v-if="visible" class="settings-overlay" @click="$emit('close')" />

    <div
      v-if="visible"
      class="settings-dialog"
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <div class="settings-body">
        <section class="settings-section">
          <div class="settings-section-title">
            Preferences
          </div>

          <div class="settings-fields">
            <div class="settings-field">
              <div class="settings-field-label">
                Theme
              </div>
              <div class="settings-swatches">
                <button
                  v-longpress-tooltip
                  v-for="color in colors"
                  :key="color.value"
                  class="theme-swatch"
                  :style="swatchStyle(color)"
                  :title="color.name"
                  @click="setTheme(color.value)"
                />
              </div>
            </div>

            <div class="settings-field">
              <div class="settings-field-label">
                Bitrate
              </div>
              <div class="settings-quality">
                <button
                  v-longpress-tooltip
                  v-for="option in [
                    { icon: 'verylow', value: 64 },
                    { icon: 'low', value: 96 },
                    { icon: 'medium', value: 132 },
                    { icon: 'high', value: 192 }
                  ]"
                  :key="option.value"
                  class="btn btn-sm settings-quality-button"
                  :class="{
                    'btn-outline-active': streamQuality === option.value,
                    'btn-outline-inactive': streamQuality !== option.value
                  }"
                  :title="'Streaming rate ' + option.value + ' kbps'"
                  @click="setStreamQuality(option.value)"
                >
                  <Icon :icon="option.icon" />
                </button>
              </div>
            </div>

            <div class="settings-field">
              <div class="settings-field-label">
                ReplayGain
              </div>
              <div class="settings-quality">
                <button
                  v-longpress-tooltip
                  v-for="option in replayGainOptions"
                  :key="option.value"
                  class="btn btn-sm settings-quality-button"
                  :class="{
                    'btn-outline-active': replayGainMode === option.value,
                    'btn-outline-inactive': replayGainMode !== option.value
                  }"
                  :title="option.title"
                  @click="setReplayGainMode(option.value)"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>

            <div class="settings-field">
              <div class="settings-field-label">
                Stereo width
              </div>
              <div class="settings-toggle-row">
                <span class="settings-toggle-label">
                  {{ stereoWidthEnabled ? 'Enabled' : 'Disabled' }}
                </span>
                <div
                  class="cache-toggle"
                  :class="{ active: stereoWidthEnabled }"
                  @click.stop="toggleStereoWidth"
                >
                  <div class="cache-toggle-knob" />
                </div>
              </div>
            </div>
          </div>

        </section>

        <section class="settings-section">
          <div class="settings-section-title">
            Storage & account
          </div>

          <div class="settings-info">
            <div class="settings-info-row">
              <span>Audio cache</span>
              <span>{{ cacheSize }} MB</span>
            </div>
          </div>

          <div class="settings-row" @click.stop>
            <div class="settings-row-text">
              <span class="settings-row-label">Image cache</span>
              <span class="settings-row-value">
                <template v-if="isCachingImages">
                  {{ imageCacheProgress }}<Icon icon="spin" class="ms-1" />
                </template>
                <template v-else-if="imageCachedCount !== null && imageCachedCount > 0">
                  {{ imageCachedCount }} images
                </template>
                <template v-else>
                  {{ imageCacheEnabled ? 'Enabled' : 'Disabled' }}
                </template>
              </span>
            </div>
            <div
              class="cache-toggle ms-3"
              :class="{ active: imageCacheEnabled }"
              @click.stop="toggleImageCache"
            >
              <div class="cache-toggle-knob" />
            </div>
          </div>

          <ul class="settings-menu">
            <TrackMenuItem @click="rescan">
              Scan server<Icon icon="refresh" />
            </TrackMenuItem>
            <TrackMenuItem @click="clearAllCache">
              Clear cache<Icon icon="trash" />
            </TrackMenuItem>
          </ul>

          <ul class="settings-menu settings-menu-account">
            <TrackMenuItem @click="logout">
              Log out<Icon icon="logout" />
            </TrackMenuItem>
            <TrackMenuItem @click="showAboutModal = true">
              About<Icon icon="info" />
            </TrackMenuItem>
          </ul>
        </section>
      </div>
    </div>

    <ConfirmDialog ref="confirmDialog" />

    <Teleport to="body">
      <About :visible="showAboutModal" @close="showAboutModal = false" />
    </Teleport>
  </div>
</template>

<script>
  import { defineComponent, ref, inject, onMounted, onBeforeUnmount, computed, watch } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import About from './About.vue'
  import { useAuth } from '@/auth/service'
  import { sleep } from '@/shared/utils'
  import { useLoader } from '@/shared/loader'
  import { useCacheStore } from '@/shared/cache'
  import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'
  import { pushReload } from '@/shared/reload'
  import { applyTheme } from '@/shared/theme'
  import { streamQuality, setStreamQuality } from '@/shared/streamQuality'
  import { ReplayGainMode } from '@/player/audio'
  import { usePlayerStore } from '@/player/store'

  export default defineComponent({
    components: {
      About: About,
      ConfirmDialog: ConfirmDialog,
    },

    props: {
      /** Whether the settings dialog is visible. */
      visible: { type: Boolean, required: true },
    },

    emits: ['close'],

    setup: function (props, context) {
      var auth = useAuth()
      var cacheStore = useCacheStore()
      var playerStore = usePlayerStore()
      var router = useRouter()
      var route = useRoute()
      var confirmDialog = ref(null)

      /** Backend API injected by the app. */
      var api = inject('$api')

      /** Theme color choices injected by the app. */
      var colors = inject('themeColors')

      var currentColor = ref(
        getComputedStyle(document.documentElement).getPropertyValue('--bs-primary')
      )

      /**
       * Style object for a theme color swatch.
       *
       * @param {Object} color
       * @returns {Object}
       */
      function swatchStyle(color) {
        var selected = currentColor.value === color.value
        var border = selected ? '2px solid var(--theme-text)' : '1px solid var(--theme-border-strong)'

        return {
          backgroundColor: color.value,
          border: border,
          boxShadow: selected ? '0 0 0 3px rgba(var(--bs-primary-rgb), 0.2)' : 'none',
        }
      }

      /**
       * Apply a theme color and persist it.
       *
       * @param {string} color
       * @returns {void}
       */
      function setTheme(color) {
        currentColor.value = color
        applyTheme(color)
      }

      /** ReplayGain modes offered by the settings dialog. */
      var replayGainOptions = [
        { value: ReplayGainMode.None, label: 'Off', title: 'No ReplayGain' },
        { value: ReplayGainMode.Track, label: 'Track', title: 'Track ReplayGain' },
        { value: ReplayGainMode.Album, label: 'Album', title: 'Album ReplayGain' }
      ]

      var replayGainMode = computed(function () {
        return playerStore.replayGainMode
      })

      var stereoWidthEnabled = computed(function () {
        return playerStore.stereoWidthEnabled
      })

      /**
       * Select a ReplayGain mode.
       *
       * @param {number} mode
       * @returns {void}
       */
      function setReplayGainMode(mode) {
        playerStore.setReplayGainMode(mode)
      }

      /** Toggle the stereo width stage. */
      function toggleStereoWidth() {
        playerStore.toggleStereoWidth()
      }

      /** Audio cache size in megabytes. */
      var cacheSize = ref(0)

      /**
       * Refresh the displayed audio cache size.
       *
       * @returns {Promise<void>}
       */
      async function updateCacheSize() {
        cacheSize.value = await cacheStore.getCacheSizeMB()
      }

      onMounted(function () {
        updateCacheSize()

        cacheStore.getImageCachedCount().then(function (count) {
          cacheStore.imageCachedCount = count
        })

        window.addEventListener('audioCached', updateCacheSize)
        window.addEventListener('audioCacheDeleted', updateCacheSize)
        window.addEventListener('audioCacheClearedAll', updateCacheSize)

        if (imageCacheEnabled.value) {
          runImageCacheAtStartup()
        }

        document.addEventListener('keydown', onKey)
      })

      onBeforeUnmount(function () {
        window.removeEventListener('audioCached', updateCacheSize)
        window.removeEventListener('audioCacheDeleted', updateCacheSize)
        window.removeEventListener('audioCacheClearedAll', updateCacheSize)
        document.removeEventListener('keydown', onKey)
      })

      function onKey(event) {
        if (props.visible && event.key === 'Escape') {
          context.emit('close')
        }
      }

      var isScanning = ref(false)
      var showAboutModal = ref(false)

      watch(
        function () {
          return props.visible
        },
        function (visible) {
          if (!visible) {
            showAboutModal.value = false
          }
        }
      )

      /**
       * Start a server scan and poll until it finishes.
       *
       * @returns {Promise<void>}
       */
      async function rescan() {
        if (isScanning.value) {
          return
        }

        var loader = useLoader()
        loader.showLoading()
        isScanning.value = true

        try {
          await api.scan()

          var scanning = false

          do {
            await sleep(1000)
            scanning = await api.getScanStatus()

            if (imageCacheEnabled.value) {
              cacheAllImages()
            }
          } while (scanning)

          pushReload()
        } finally {
          loader.hideLoading()
          isScanning.value = false
        }
      }

      /**
       * Delete every cached audio file after user confirmation.
       *
       * @returns {Promise<void>}
       */
      async function clearAllCache() {
        if (!confirmDialog.value) {
          return
        }

        var userConfirmed = await confirmDialog.value.open(
          'Delete cache',
          'About to delete all cached audio files : continue?'
        )

        if (!userConfirmed) {
          return
        }

        var loader = useLoader()
        loader.showLoading()

        try {
          var success = await cacheStore.clearAllAudioCache()

          if (success) {
            var query = Object.assign({}, route.query || {})
            query.t = Date.now().toString()

            router.replace({
              name: route.name,
              params: Object.assign({}, route.params || {}),
              query: query,
            })
          } else {
            alert('No cache found to clear.')
          }

          await updateCacheSize()
        } catch (err) {
          console.error('Error clearing cache:', err)
        } finally {
          loader.hideLoading()
        }
      }

      /**
       * Collect every artist and album image URL, then cache them.
       *
       * @returns {Promise<void>}
       */
      async function cacheAllImages() {
        if (cacheStore.isCachingImages) {
          return
        }

        var PAGE_SIZE = 500
        var requests
        var index

        cacheStore.beginImageCacheCollection()

        requests = [api.getArtists()]

        for (index = 0; index < 20; index++) {
          requests.push(api.getAlbums('a-z', PAGE_SIZE, index * PAGE_SIZE))
        }

        var responses = await Promise.all(requests)
        var artists = responses[0]
        var urls = []
        var page
        var i

        for (i = 0; i < artists.length; i++) {
          if (artists[i].image) {
            urls.push(artists[i].image)
          }
        }

        for (i = 1; i < responses.length; i++) {
          page = responses[i]

          for (var j = 0; j < page.length; j++) {
            if (page[j].image) {
              urls.push(page[j].image)
            }
          }

          if (page.length === 0) {
            break
          }
        }

        await cacheStore.cacheImages(urls)
      }

      var isCachingImages = computed(function () {
        return cacheStore.isCachingImages
      })
      var imageCachedCount = computed(function () {
        return cacheStore.imageCachedCount
      })
      var imageCacheTotal = computed(function () {
        return cacheStore.imageCacheTotal
      })

      var imageCacheProgress = computed(function () {
        var count = imageCachedCount.value

        if (imageCacheTotal.value === null) {
          return 'collecting…'
        }

        if (count === null || count === undefined) {
          count = 0
        }

        return count + '/' + imageCacheTotal.value
      })

      // ── Image cache toggle ──────────────────────────────────────────────
      var imageCacheEnabled = ref(localStorage.getItem('imageCacheEnabled') === 'true')

      /**
       * Delay the initial image cache pass so startup stays responsive.
       *
       * @returns {Promise<void>}
       */
      async function runImageCacheAtStartup() {
        await sleep(5000)
        await cacheAllImages()
      }

      /**
       * Enable or disable image caching.
       *
       * @returns {Promise<void>}
       */
      async function toggleImageCache() {
        imageCacheEnabled.value = !imageCacheEnabled.value
        localStorage.setItem('imageCacheEnabled', String(imageCacheEnabled.value))

        if (imageCacheEnabled.value) {
          cacheAllImages()
        } else {
          await cacheStore.clearImageCache()
        }
      }

      /**
       * Log out after user confirmation.
       *
       * @returns {Promise<void>}
       */
      async function logout() {
        if (!confirmDialog.value) {
          return
        }

        var userConfirmed = await confirmDialog.value.open(
          'Logout',
          'About to end Airdrome session : continue?'
        )

        if (!userConfirmed) {
          return
        }

        auth.logout()
        router.go(0)
      }

      return {
        colors: colors,
        setTheme: setTheme,
        swatchStyle: swatchStyle,
        streamQuality: streamQuality,
        setStreamQuality: setStreamQuality,
        replayGainOptions: replayGainOptions,
        replayGainMode: replayGainMode,
        setReplayGainMode: setReplayGainMode,
        stereoWidthEnabled: stereoWidthEnabled,
        toggleStereoWidth: toggleStereoWidth,
        cacheSize: cacheSize,
        showAboutModal: showAboutModal,
        rescan: rescan,
        clearAllCache: clearAllCache,
        logout: logout,
        confirmDialog: confirmDialog,
        isCachingImages: isCachingImages,
        imageCacheProgress: imageCacheProgress,
        imageCachedCount: imageCachedCount,
        imageCacheEnabled: imageCacheEnabled,
        toggleImageCache: toggleImageCache,
      }
    },
  })
</script>

<style scoped>
  .settings-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    z-index: 9998;
  }

  .settings-dialog {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    width: min(30rem, 94vw);
    max-height: 86vh;
    overflow: hidden;
    background: var(--theme-elevation-1);
    border: 1px solid var(--theme-border-strong);
    border-radius: var(--theme-radius-lg);
    box-shadow: var(--theme-shadow-2);
    z-index: 9999;
    font-size: 0.9rem;
  }

  .settings-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--theme-border-strong) transparent;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.5rem;
  }

  .settings-body::-webkit-scrollbar {
    width: 6px;
  }

  .settings-body::-webkit-scrollbar-button {
    display: none;
    width: 0;
    height: 0;
  }

  .settings-body::-webkit-scrollbar-thumb {
    background: var(--theme-border-strong);
    border-radius: 999px;
  }

  .settings-body::-webkit-scrollbar-track {
    background: transparent;
  }

  .settings-section {
    padding: 0.5rem;
    border: 1px solid var(--theme-border);
    border-radius: 0.65rem;
    background: var(--theme-elevation-0);
  }

  .settings-section-title {
    margin-bottom: 0.35rem;
    font-size: 0.65rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--theme-text-muted);
  }

  .settings-fields {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .settings-field {
    min-width: 0;
  }

  .settings-field + .settings-field {
    padding-top: 0.5rem;
    border-top: 1px solid var(--theme-border);
  }

  .settings-field-label {
    margin-bottom: 0.35rem;
    font-size: 0.65rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--theme-text-muted);
  }

  .settings-swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .theme-swatch {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    cursor: pointer;
    outline: none;
    padding: 0;
    background: transparent;
    transition: transform 0.15s ease;
  }

  .theme-swatch:hover {
    transform: scale(1.12);
  }

  .settings-quality {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .settings-quality-button {
    min-width: 2.25rem;
  }

  .settings-toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: 24px;
  }

  .settings-toggle-label {
    font-size: 0.8rem;
  }

  .settings-info {
    display: flex;
    flex-direction: column;
  }

  .settings-info-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.5rem 0;
    font-size: 0.8rem;
    border-bottom: 1px solid var(--theme-border);
  }

  .settings-info-row:last-child {
    border-bottom: 0;
  }

  .settings-info-row span:first-child {
    color: var(--theme-text-muted);
  }

  .settings-info-row span:last-child {
    text-align: right;
  }

  .settings-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.5rem;
    border-radius: 0.5rem;
    transition: background 0.15s ease;
  }

  .settings-row:hover {
    background: var(--theme-elevation-2);
  }

  .settings-row-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .settings-row-label {
    font-size: 0.8rem;
  }

  .settings-row-value {
    margin-top: 0.05rem;
    font-size: 0.7rem;
    color: var(--theme-text-muted);
  }

  .settings-menu {
    list-style: none;
    margin: 0.5rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }

  .settings-menu :deep(.dropdown-item) {
    width: 100%;
    padding: 0.5rem;
    border-radius: 0.5rem;
    font-size: 0.8rem;
    color: var(--theme-text);
    background: transparent;
  }

  .settings-menu :deep(.dropdown-item:hover),
  .settings-menu :deep(.dropdown-item:focus) {
    background: var(--theme-elevation-2);
    color: var(--bs-primary);
  }

  .settings-menu :deep(.dropdown-item .icon) {
    opacity: 0.75;
  }

  .settings-menu-account {
    margin-top: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--theme-border);
  }

  .btn-outline-active,
  .btn-outline-active:hover,
  .btn-outline-active:focus {
    background-color: rgba(var(--bs-primary-rgb), 0.15);
    border-color: var(--bs-primary);
  }

  .btn-outline-inactive,
  .btn-outline-inactive:hover,
  .btn-outline-inactive:focus {
    border-color: var(--bs-secondary);
  }

  .cache-toggle {
    flex-shrink: 0;
    width: 34px;
    height: 18px;
    border-radius: 9px;
    background: var(--theme-elevation-4);
    position: relative;
    cursor: pointer;
    transition: background 0.2s;
  }

  .cache-toggle.active {
    background: var(--bs-primary);
  }

  .cache-toggle-knob {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  }

  .cache-toggle.active .cache-toggle-knob {
    transform: translateX(16px);
  }
</style>
