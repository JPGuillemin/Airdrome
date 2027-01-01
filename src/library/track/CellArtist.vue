// CellArtist.vue
<template>
  <td class="d-none d-lg-table-cell">
    <div class="truncate-cell">
      <span v-for="(artist, index) in displayArtists" :key="artist.id || artist.name || index">
        <span v-if="index > 0">, </span>
        <router-link
          v-if="artist.id"
          :to="{ name: 'artist', params: { id: artist.id } }"
          @click.stop
        >
          {{ artist.name }}
        </router-link>
        <span v-else>
          {{ artist.name }}
        </span>
      </span>
    </div>
  </td>
</template>

<script>
  import { defineComponent } from 'vue'

  export default defineComponent({
    name: 'CellArtist',
    props: {
      /** Track whose album artists are displayed. */
      track: { type: Object, required: true }
    },
    computed: {
      /** Album artists from the Album Artist tags, falling back to track artists. */
      displayArtists: function () {
        var albumArtists = this.track.albumArtists

        if (albumArtists && albumArtists.length) {
          return albumArtists
        }

        if (this.track.albumArtist) {
          return [{ id: this.track.albumArtistId, name: this.track.albumArtist }]
        }

        return this.track.artists || []
      }
    }
  })
</script>
