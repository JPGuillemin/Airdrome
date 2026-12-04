// Default.vue
<template>
  <div>
    <div class="min-vh-100 d-flex">
      <Sidebar />
      <main class="container-fluid py-2">
        <TopNav />
        <slot />
        <Player />
        <MobileNavBar />
      </main>
    </div>
    <SettingsDialog
      :visible="store.settingsVisible"
      @close="store.hideSettings()"
    />
  </div>
</template>

<script>
  import { defineComponent } from 'vue'
  import TopNav from '@/app/TopNav.vue'
  import Sidebar from '@/app/Sidebar.vue'
  import Player from '@/player/Player.vue'
  import MobileNavBar from '@/app/MobileNavBar.vue'
  import SettingsDialog from '@/app/SettingsDialog.vue'
  import { useMainStore } from '@/shared/store'

  export default defineComponent({
    components: {
      TopNav: TopNav,
      Sidebar: Sidebar,
      Player: Player,
      MobileNavBar: MobileNavBar,
      SettingsDialog: SettingsDialog,
    },

    setup: function () {
      var store = useMainStore()

      return {
        store: store,
      }
    },
  })
</script>

<style scoped>
  main {
    margin-bottom: 80px;
    overflow-x: hidden;
  }
  @media (max-width: 767px) {
    main {
      margin-bottom: 140px; /* Player + MobileNav */
    }
  }
</style>
