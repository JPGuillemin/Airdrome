// SidebarNav.vue
<template>
  <nav class="nav sidebar-nav adapt-text flex-column">
    <router-link
      :to="{name: 'discover'}"
      class="nav-link mt-2"
    >
      <Icon icon="discover" class="me-2 ml-2" />
      <span class="bold">Cockpit</span>
    </router-link>

    <router-link
      :to="{name: 'queue'}"
      class="nav-link mt-2"
      :class="{ 'router-link-active': route.fullPath.includes('/queue') }"
    >
      <Icon icon="soundwave" class="me-2 ml-2" />
      <span class="bold">Playing</span>
    </router-link>

    <router-link
      :to="{name: 'genres', params: { sort: 'cloud' }}"
      class="nav-link mt-3"
      :class="{ 'router-link-active': route.fullPath.includes('/genres/') }"
    >
      <Icon icon="genres" class="me-2 ml-2" />
      <span class="bold">Genres</span>
    </router-link>

    <router-link
      :to="{name: 'artists', params: { sort: 'default' }}"
      class="nav-link mt-2"
      :class="{ 'router-link-active': route.fullPath.includes('/artists/') }"
    >
      <Icon icon="artists" class="me-2 ml-2" />
      <span class="bold">Artists</span>
    </router-link>

    <router-link
      :to="{ name: 'albums-default' }"
      class="nav-link mt-2"
      :class="{ 'router-link-active': route.fullPath.includes('/albums/') }"
    >
      <Icon icon="albums" class="me-2 ml-2" />
      <span class="bold">Albums</span>
    </router-link>

    <div class="sidebar-subnav">
      <router-link
        :to="{name: 'albums', params: { sort: 'recently-added' }}"
        class="nav-link"
        :class="{ 'router-link-active': isAlbumSort('recently-added') }"
      >
        <span>Recently Added</span>
      </router-link>

      <router-link
        :to="{name: 'albums', params: { sort: 'most-played' }}"
        class="nav-link mt-1"
        :class="{ 'router-link-active': isAlbumSort('most-played') }"
      >
        <span>Most Played</span>
      </router-link>

      <router-link
        :to="{name: 'albums', params: { sort: 'recently-played' }}"
        class="nav-link mt-1"
        :class="{ 'router-link-active': isAlbumSort('recently-played') }"
      >
        <span>Recently Played</span>
      </router-link>
    </div>

    <router-link
      :to="{name: 'playlists', params: { sort: 'default' }}"
      class="nav-link mt-2"
      :class="{ 'router-link-active': route.fullPath.includes('/playlist') }"
    >
      <Icon icon="playlist" class="me-2 ml-2" />
      <span class="bold">Playlists</span>
    </router-link>

    <router-link
      :to="{name: 'favourites', params: { section: 'albums' }}"
      class="nav-link mt-2"
      :class="{ 'router-link-active': route.fullPath.includes('/favourites') }"
    >
      <Icon icon="heart" class="me-2 ml-2" />
      <span class="bold">Favourites</span>
    </router-link>

    <div class="sidebar-subnav">
      <router-link
        :to="{name: 'favourites', params: { section: 'albums' }}"
        class="nav-link"
        :class="{ 'router-link-active': isFavouriteSection('albums') }"
      >
        <span>Albums</span>
      </router-link>

      <router-link
        :to="{name: 'favourites', params: { section: 'artists' }}"
        class="nav-link mt-1"
        :class="{ 'router-link-active': isFavouriteSection('artists') }"
      >
        <span>Artists</span>
      </router-link>

      <router-link
        :to="{name: 'favourites', params: { section: 'tracks' }}"
        class="nav-link mt-1"
        :class="{ 'router-link-active': isFavouriteSection('tracks') }"
      >
        <span>Tracks</span>
      </router-link>
    </div>

    <button
      type="button"
      class="nav-link sidebar-settings mt-4"
      @click="openSettings"
    >
      <Icon icon="gear" class="me-2 ml-2" />
      <span class="bold">Settings</span>
    </button>

  </nav>
</template>

<script>
  import { defineComponent } from 'vue'
  import { useMainStore } from '@/shared/store'
  import { useRoute } from 'vue-router'

  export default defineComponent({
    setup: function () {
      var store = useMainStore()
      var route = useRoute()

      /**
       * Tell whether the current album list uses the given sort.
       *
       * @param {string} sort
       * @returns {boolean}
       */
      function isAlbumSort(sort) {
        return route.name === 'albums' && route.params.sort === sort
      }

      /**
       * Tell whether the current favourites view shows the given section.
       *
       * @param {string} section
       * @returns {boolean}
       */
      function isFavouriteSection(section) {
        var current = route.params.section || 'albums'

        return route.name === 'favourites' && current === section
      }

      function openSettings() {
        store.hideMenu()
        store.showSettings()
      }

      return {
        store: store,
        route: route,
        isAlbumSort: isAlbumSort,
        isFavouriteSection: isFavouriteSection,
        openSettings: openSettings,
      }
    },
  })
</script>

<style>
  .sidebar-nav {
    margin: 17px 10px;
    padding-left: 10px;
  }

  .sidebar-nav > .nav-link.mt-2 {
    margin-top: 0.35rem !important;
  }

  .sidebar-subnav {
    display: flex;
    flex-direction: column;
    margin-left: 22px;
    padding-left: 6px;
    border-left: 1px solid var(--theme-border);
  }

  .sidebar-subnav .nav-link {
    padding-top: 0.15rem;
    padding-bottom: 0.15rem;
    font-size: 0.85em;
    white-space: nowrap;
  }

  .sidebar-settings {
    width: 100%;
    border: 0;
    border-top: 1px solid var(--theme-border);
    border-radius: 0;
    background: transparent;
    text-align: left;
    font: inherit;
    cursor: pointer;
    padding-top: 0.75rem;
  }

  .sidebar-exit {
    width: 100%;
    border: 0;
    border-radius: 0;
    background: transparent;
    text-align: left;
    font: inherit;
    cursor: pointer;
    color: var(--bs-danger);
  }

  .sidebar-exit:hover {
    color: var(--bs-danger);
    opacity: 0.85;
  }
</style>
