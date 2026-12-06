// TopNav.vue
<template>
  <div class="top-nav">
    <div class="top-nav-shape elevated d-flex justify-content-between align-items-center pb-2 pt-2">
      <div class="d-flex align-items-center">
        <button
          v-longpress-tooltip
          class="btn btn-transparent flex-grow-1 flex-md-grow-0 ml-1"
          title="Home"
          @click="handleLogoClick"
        >
          <div class="logo-wrapper">
            <div :class="['logo-mask', { spinning: isPlaying }]"></div>
          </div>
        </button>
        <div class="brand-title mr-2">
          AIRDROME
        </div>
      </div>

      <div class="d-flex align-items-center">
        <SearchForm class="flex-grow-1 flex-md-grow-0 mx-2" />
        <button
          v-if="store.username"
          v-longpress-tooltip
          type="button"
          class="btn btn-transparent px-2"
          title="Settings"
          @click="store.showSettings()"
        >
          <Icon icon="sliders" color="var(--bs-secondary)" />
        </button>
      </div>
    </div>
  </div>
</template>

<script>
  import { defineComponent, computed } from 'vue'
  import { useRouter } from 'vue-router'
  import SearchForm from '@/library/search/SearchForm.vue'
  import { useMainStore } from '@/shared/store'
  import { usePlayerStore } from '@/player/store'

  export default defineComponent({
    components: {
      SearchForm: SearchForm,
    },

    setup: function () {
      var store = useMainStore()
      var playerStore = usePlayerStore()
      var router = useRouter()

      var isPlaying = computed(function () {
        return playerStore.isPlaying && playerStore.track !== null
      })

      function handleLogoClick() {
        if (window.innerWidth >= 768) {
          router.push({ name: 'discover' })
        } else {
          store.toggleMenu()
        }
      }

      return {
        store: store,
        isPlaying: isPlaying,
        handleLogoClick: handleLogoClick,
      }
    },
  })
</script>

<style scoped>
  .top-nav {
    position: fixed;
    inset: 0;
    background: var(--theme-elevation-0);
    height: 56px;
    z-index: 1000;
  }

  .top-nav-shape {
    margin: 5px;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    width: auto;
    z-index: 1001;
    height: 46px;
    border-radius: var(--theme-radius-md);
    background: var(--theme-elevation-1);
    border: 1px solid var(--theme-border);
    box-shadow: var(--theme-shadow-1);
  }

  .logo-mask {
    width: 32px;
    height: 32px;
    background-color: var(--bs-primary);

    -webkit-mask: url('@/shared/assets/logo.svg') no-repeat center;
    mask: url('@/shared/assets/logo.svg') no-repeat center;

    -webkit-mask-size: contain;
    mask-size: contain;
  }

  .brand-title {
    display: flex;
    align-items: center;
    height: 100%;
    margin: 0;
    color: var(--bs-secondary);
    font-weight: 600;
  }

  .logo-wrapper {
    width: 32px;
    height: 32px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .logo-wrapper img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .spinning {
    animation: spin 2s linear infinite;
    transform-origin: center;
    backface-visibility: hidden;
    will-change: transform;
    transition: transform 0.3s ease-in-out;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
</style>
