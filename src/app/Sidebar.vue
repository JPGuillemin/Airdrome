// Sidebar.vue
<template>
  <div class="main-content sidebar-container">
    <div class="sidebar-fixed d-none d-md-block">
      <SidebarNav />
    </div>
    <div
      v-if="store.menuVisible"
      class="offcanvas-wrapper d-md-none"
      @click="store.hideMenu"
    >
      <div
        class="offcanvas-panel"
        @click.stop
      >
        <SidebarNav />
      </div>
    </div>
  </div>
</template>

<script>
  import { defineComponent, watch } from 'vue'
  import SidebarNav from './SidebarNav.vue'
  import { useMainStore } from '@/shared/store'
  import { useRoute } from 'vue-router'

  export default defineComponent({
    components: {
      SidebarNav: SidebarNav,
    },
    setup: function () {
      var store = useMainStore()
      var route = useRoute()

      watch(
        function () {
          return route.fullPath
        },
        function () {
          store.hideMenu()
        }
      )

      return {
        store: store,
      }
    },
  })
</script>

<style>
  .sidebar-container {
    background: var(--theme-elevation-0);
    min-height: 100vh;
  }

  .sidebar-container .sidebar-fixed {
    padding-bottom: 150px;
    width: 190px;
    position: sticky;
    top: 46px;
    max-height: calc(100vh - 46px);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.25) transparent;
    z-index: 500;
    background: var(--theme-elevation-0);
    border-right: 1px solid var(--theme-border);
    min-height: calc(100vh - var(--mobile-nav-height));
  }

  .sidebar-container .sidebar-fixed::-webkit-scrollbar {
    width: 6px;
  }

  .sidebar-container .sidebar-fixed::-webkit-scrollbar-button {
    display: none;
    width: 0;
    height: 0;
  }

  .sidebar-container .sidebar-fixed::-webkit-scrollbar-thumb {
    background-color: rgba(255, 255, 255, 0.25);
    border-radius: 999px;
  }

  .sidebar-container .sidebar-fixed::-webkit-scrollbar-thumb:hover {
    background-color: rgba(255, 255, 255, 0.4);
  }

  .sidebar-container .sidebar-fixed::-webkit-scrollbar-track {
    background: transparent;
  }

  .offcanvas {
    z-index: 600;
  }

  .offcanvas-wrapper {
    position: fixed;
    inset: 0;
    z-index: 600;
    background: rgba(0, 0, 0, 0.6); /* backdrop */
    backdrop-filter: blur(6px);
  }

  .offcanvas-panel {
    width: 50%;
    max-width: 280px;
    height: calc(100% - 46px);
    margin-top: 46px;
    background: var(--theme-elevation-0);
    overflow-y: auto;
    padding-bottom: 140px;
  }

  @media (max-width: 768px) {
    .offcanvas.offcanvas-start {
      width: 50% !important; /* half the screen */
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(6px);
    }
  }
</style>
