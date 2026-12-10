// Icon.vue
<template>
  <!-- eslint-disable vue/no-v-html -->
  <svg
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    focusable="false"
    aria-hidden="true"
    width="1em"
    height="1em"
    fill="currentColor"
    preserveAspectRatio="xMidYMid meet"
    :viewBox="viewBox"
    class="bi icon"
    :class="{ 'icon-spin': icon === 'spin' }"
    v-bind="$attrs"
    v-html="path"
  />
</template>
<script>
  import { defineComponent } from 'vue'
  import iconAlbum from '@iconify-icons/reicon/cd'
  import iconArrowUpDown from '@iconify-icons/reicon/sort-down-up'
  import iconArtist from '@iconify-icons/reicon/incognito'
  import iconCheck from '@iconify-icons/reicon/check'
  import iconCheckCircle from '@iconify-icons/reicon/check-circle'
  import iconChevronRight from '@iconify-icons/reicon/chevron-right'
  import iconCloud from '@iconify-icons/reicon/cloud'
  import iconDownload from '@iconify-icons/reicon/download'
  import iconEdit from '@iconify-icons/reicon/edit'
  import iconFiles from '@iconify-icons/reicon/files'
  import iconFolder from '@iconify-icons/reicon/folder'
  import iconGear from '@iconify-icons/reicon/gear'
  import iconGenre from '@iconify-icons/reicon/palette2'
  import iconGoBack from '@iconify-icons/reicon/arrow-left-circle'
  import iconHeart from '@iconify-icons/reicon/heart'
  import iconHeartFill from '@iconify-icons/reicon/heart-filled'
  import iconHigh from '@iconify-icons/reicon/speed-max-filled'
  import iconDiscover from '@iconify-icons/reicon/speedometer'
  import iconInfo from '@iconify-icons/reicon/info-circle'
  import iconLibrary from '@iconify-icons/reicon/library'
  import iconLink from '@iconify-icons/reicon/arrow-up-right'
  import iconList from '@iconify-icons/reicon/list'
  import iconLogout from '@iconify-icons/reicon/logout'
  import iconLow from '@iconify-icons/reicon/speed-mid'
  import iconMedium from '@iconify-icons/reicon/speed-max'
  import iconMost from '@iconify-icons/reicon/chart-trend'
  import iconMusicNote from '@iconify-icons/reicon/music-note'
  import iconMusicNoteBeamed from '@iconify-icons/reicon/music-notes'
  import iconMusicNoteVariant from '@iconify-icons/reicon/music-note-variant'
  import iconMute from '@iconify-icons/reicon/volume-mute'
  import iconNav from '@iconify-icons/reicon/menu'
  import iconPause from '@iconify-icons/reicon/pause'
  import iconPerson from '@iconify-icons/reicon/user'
  import iconPlay from '@iconify-icons/reicon/play'
  import iconPlaylist from '@iconify-icons/reicon/playlist'
  import iconPlus from '@iconify-icons/reicon/plus'
  import iconPodcast from '@iconify-icons/reicon/podcast'
  import iconRadio from '@iconify-icons/reicon/station'
  import iconRandom from '@iconify-icons/reicon/shuffle-filled'
  import iconRecent from '@iconify-icons/reicon/history'
  import iconNew from '@iconify-icons/reicon/clock'
  import iconRecycle from '@iconify-icons/reicon/arrows-rotate'
  import iconRefresh from '@iconify-icons/reicon/refresh'
  import iconReload from '@iconify-icons/reicon/refresh-2'
  import iconRepeat from '@iconify-icons/reicon/repeat'
  import iconShuffle from '@iconify-icons/reicon/shuffle'
  import iconSkipEnd from '@iconify-icons/reicon/skip-next'
  import iconSkipStart from '@iconify-icons/reicon/skip-prev'
  import iconSliders from '@iconify-icons/reicon/sliders'
  import iconSortAlpha from '@iconify-icons/reicon/sort-alpha'
  import iconSoundwave from '@iconify-icons/reicon/soundwave'
  import iconSoundwaveCircle from '@iconify-icons/reicon/soundwave-circle'
  import iconSoundwaveCircleFilled from '@iconify-icons/reicon/soundwave-circle-filled'
  import iconStars from '@iconify-icons/reicon/stars'
  import iconStack from '@iconify-icons/reicon/layers'
  import iconThreeDotsVertical from '@iconify-icons/reicon/more'
  import iconTracks from '@iconify-icons/reicon/list-check'
  import iconTrash from '@iconify-icons/reicon/trash'
  import iconVeryLow from '@iconify-icons/reicon/speed-low'
  import iconUpCircle from '@iconify-icons/reicon/angle-up-circle'
  import iconVolume from '@iconify-icons/reicon/volume-high'
  import iconVolumeKnobFilled from '@iconify-icons/reicon/volume-knob-filled'
  import iconX from '@iconify-icons/reicon/x'
  import iconSpin from '@iconify-icons/reicon/loader'
  import iconVDots from '@iconify-icons/bi/three-dots-vertical'

  var icons = {
    albums: iconAlbum,
    'arrow-up-down': iconArrowUpDown,
    artists: iconArtist,
    check: iconCheck,
    'check-circle': iconCheckCircle,
    'chevron-right': iconChevronRight,
    cloud: iconCloud,
    discover: iconDiscover,
    download: iconDownload,
    edit: iconEdit,
    files: iconFiles,
    folder: iconFolder,
    gear: iconGear,
    genres: iconGenre,
    goback: iconGoBack,
    heart: iconHeart,
    high: iconHigh,
    'heart-fill': iconHeartFill,
    info: iconInfo,
    library: iconLibrary,
    link: iconLink,
    list: iconList,
    logout: iconLogout,
    low: iconLow,
    medium: iconMedium,
    most: iconMost,
    'music-note': iconMusicNote,
    'music-notes-beamed': iconMusicNoteBeamed,
    'music-note-variant': iconMusicNoteVariant,
    mute: iconMute,
    nav: iconNav,
    new: iconNew,
    pause: iconPause,
    person: iconPerson,
    play: iconPlay,
    playlist: iconPlaylist,
    plus: iconPlus,
    podcast: iconPodcast,
    queue: iconPlaylist,
    'queue-next': iconTracks,
    radio: iconRadio,
    random: iconRandom,
    recent: iconRecent,
    recycle: iconRecycle,
    refresh: iconRefresh,
    reload: iconReload,
    repeat: iconRepeat,
    shuffle: iconShuffle,
    'skip-end': iconSkipEnd,
    'skip-start': iconSkipStart,
    sliders: iconSliders,
    'sort-alpha': iconSortAlpha,
    soundwave: iconSoundwave,
    'soundwave-circle': iconSoundwaveCircle,
    'soundwave-circle-filled': iconSoundwaveCircleFilled,
    stars: iconStars,
    stack: iconStack,
    'three-dots-vertical': iconThreeDotsVertical,
    tracks: iconTracks,
    trash: iconTrash,
    'up-circle': iconUpCircle,
    verylow: iconVeryLow,
    volume: iconVolume,
    'volume-knob-filled': iconVolumeKnobFilled,
    x: iconX,
    spin: iconSpin,
    vdots: iconVDots
  }

  export default defineComponent({
    props: {
      /** Name of the icon to render. */
      icon: { type: String, required: true }
    },
    computed: {
      iconData: function () {
        if (this.icon in icons) {
          return icons[this.icon]
        }

        console.warn('Unknown icon \'' + this.icon + '\'')
        return null
      },
      path: function () {
        if (this.iconData) {
          return this.iconData.body
        }

        return ''
      },
      viewBox: function () {
        var data = this.iconData

        if (!data) {
          return '0 0 24 24'
        }

        var left = data.left || 0
        var top = data.top || 0
        var width = data.width || 24
        var height = data.height || 24

        return left + ' ' + top + ' ' + width + ' ' + height
      }
    }
  })
</script>
<style>
  .icon.bi,
  .dropdown-item .icon.bi,
  .dropdown-toggle .icon.bi,
  .input-group-text .icon.bi {
    font-size: 125%;
    vertical-align: text-bottom;
    pointer-events: none;
  }

  .icon-spin {
    animation: icon-spin 1s linear infinite;
    transform-box: fill-box;
    transform-origin: center;
  }

  @keyframes icon-spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
