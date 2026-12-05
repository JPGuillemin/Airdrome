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
    viewBox="0 0 16 16"
    class="bi icon"
    v-bind="$attrs"
    v-html="path"
  />
</template>
<script>
  import { defineComponent } from 'vue'
  import iconAlbum from '@iconify-icons/bi/disc'
  import iconArrowUpDown from '@iconify-icons/bi/arrow-up-down'
  import iconArtist from '@iconify-icons/bi/incognito'
  import iconCheck from '@iconify-icons/bi/check'
  import iconCheckCircle from '@iconify-icons/bi/check-circle'
  import iconChevronRight from '@iconify-icons/bi/chevron-compact-right'
  import iconCloud from '@iconify-icons/bi/clouds'
  import iconDownload from '@iconify-icons/bi/download'
  import iconEdit from '@iconify-icons/bi/pencil-square'
  import iconFiles from '@iconify-icons/bi/files'
  import iconFolder from '@iconify-icons/bi/folder'
  import iconGear from '@iconify-icons/bi/gear-fill'
  import iconGenre from '@iconify-icons/bi/palette'
  import iconGoBack from '@iconify-icons/bi/arrow-left-circle'
  import iconHeart from '@iconify-icons/bi/heart'
  import iconHeartFill from '@iconify-icons/bi/heart-fill'
  import iconHigh from '@iconify-icons/bi/thermometer-high'
  import iconDiscover from '@iconify-icons/bi/speedometer'
  import iconInfo from '@iconify-icons/bi/info-circle'
  import iconLibrary from '@iconify-icons/bi/collection'
  import iconLink from '@iconify-icons/bi/box-arrow-up-right'
  import iconList from '@iconify-icons/bi/list'
  import iconLogout from '@iconify-icons/bi/escape'
  import iconLow from '@iconify-icons/bi/thermometer-low'
  import iconMedium from '@iconify-icons/bi/thermometer-half'
  import iconMost from '@iconify-icons/bi/graph-up-arrow'
  import iconMusicNote from '@iconify-icons/bi/music-note'
  import iconMusicNoteBeamed from '@iconify-icons/bi/music-note-beamed'
  import iconMute from '@iconify-icons/bi/volume-mute-fill'
  import iconNav from '@iconify-icons/bi/list'
  import iconPause from '@iconify-icons/bi/pause-fill'
  import iconPerson from '@iconify-icons/bi/person-fill'
  import iconPlay from '@iconify-icons/bi/play-fill'
  import iconPlaylist from '@iconify-icons/bi/music-note-list'
  import iconPlus from '@iconify-icons/bi/plus'
  import iconPodcast from '@iconify-icons/bi/rss'
  import iconRadio from '@iconify-icons/bi/broadcast'
  import iconRandom from '@iconify-icons/bi/dice-3'
  import iconRecent from '@iconify-icons/bi/clock-history'
  import iconNew from '@iconify-icons/bi/clock-fill'
  import iconRecycle from '@iconify-icons/bi/recycle'
  import iconRefresh from '@iconify-icons/bi/arrow-counterclockwise'
  import iconReload from '@iconify-icons/bi/arrow-repeat'
  import iconRepeat from '@iconify-icons/bi/repeat'
  import iconShuffle from '@iconify-icons/bi/shuffle'
  import iconSkipEnd from '@iconify-icons/bi/skip-end-fill'
  import iconSkipStart from '@iconify-icons/bi/skip-start-fill'
  import iconSliders from '@iconify-icons/bi/sliders'
  import iconStars from '@iconify-icons/bi/stars'
  import iconSoundwave from '@iconify-icons/bi/soundwave'
  import iconStack from '@iconify-icons/bi/stack'
  import iconThreeDotsVertical from '@iconify-icons/bi/three-dots-vertical'
  import iconTracks from '@iconify-icons/bi/list-task'
  import iconTrash from '@iconify-icons/bi/trash'
  import iconVeryLow from '@iconify-icons/bi/thermometer'
  import iconVolume from '@iconify-icons/bi/volume-up-fill'
  import iconX from '@iconify-icons/bi/x'
  import iconSpin from '@iconify-icons/svg-spinners/bars-scale-middle'

  var icons = {
    albums: iconAlbum.body,
    'arrow-up-down': iconArrowUpDown.body,
    artists: iconArtist.body,
    check: iconCheck.body,
    'check-circle': iconCheckCircle.body,
    'chevron-right': iconChevronRight.body,
    cloud: iconCloud.body,
    discover: iconDiscover.body,
    download: iconDownload.body,
    edit: iconEdit.body,
    files: iconFiles.body,
    folder: iconFolder.body,
    gear: iconGear.body,
    genres: iconGenre.body,
    goback: iconGoBack.body,
    heart: iconHeart.body,
    high: iconHigh.body,
    'heart-fill': iconHeartFill.body,
    info: iconInfo.body,
    library: iconLibrary.body,
    link: iconLink.body,
    list: iconList.body,
    logout: iconLogout.body,
    low: iconLow.body,
    medium: iconMedium.body,
    most: iconMost.body,
    'music-note': iconMusicNote.body,
    'music-notes-beamed': iconMusicNoteBeamed.body,
    mute: iconMute.body,
    nav: iconNav.body,
    new: iconNew.body,
    pause: iconPause.body,
    person: iconPerson.body,
    play: iconPlay.body,
    playlist: iconPlaylist.body,
    plus: iconPlus.body,
    podcast: iconPodcast.body,
    radio: iconRadio.body,
    random: iconRandom.body,
    recent: iconRecent.body,
    recycle: iconRecycle.body,
    refresh: iconRefresh.body,
    reload: iconReload.body,
    repeat: iconRepeat.body,
    shuffle: iconShuffle.body,
    'skip-end': iconSkipEnd.body,
    'skip-start': iconSkipStart.body,
    sliders: iconSliders.body,
    stars: iconStars.body,
    soundwave: iconSoundwave.body,
    stack: iconStack.body,
    'three-dots-vertical': iconThreeDotsVertical.body,
    tracks: iconTracks.body,
    trash: iconTrash.body,
    verylow: iconVeryLow.body,
    volume: iconVolume.body,
    x: iconX.body,
    spin: '<g transform="scale(0.6)">' + iconSpin.body + '</g>'
  }

  export default defineComponent({
    props: {
      /** Name of the icon to render. */
      icon: { type: String, required: true }
    },
    computed: {
      path: function () {
        if (this.icon in icons) {
          return icons[this.icon]
        }

        console.warn('Unknown icon \'' + this.icon + '\'')
        return ''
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
</style>
