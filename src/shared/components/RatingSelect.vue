// RatingSelect.vue
<template>
  <OverflowMenu
    direction="up"
    variant="transparent"
    class="header-buttons rating-select"
    :class="{ 'rating-select-active': modelValue > 0 }"
    :icon="modelValue > 0 ? 'star-fill' : 'star'"
    :title="buttonTitle"
  >
    <TrackMenuItem
      v-for="star in [5, 4, 3, 2, 1]"
      :key="star"
      :icon="star <= modelValue ? 'star-fill' : 'star'"
      class="on-top"
      @click="select(star)"
    >
      {{ star }} star{{ star > 1 ? 's' : '' }}
    </TrackMenuItem>
    <TrackMenuItem
      v-if="modelValue > 0"
      icon="x"
      class="on-top"
      @click="select(0)"
    >
      Clear rating
    </TrackMenuItem>
  </OverflowMenu>
</template>

<script>
  import { defineComponent, computed } from 'vue'

  export default defineComponent({
    props: {
      /** Current rating (0-5). */
      modelValue: { type: Number, default: 0 },
      /** Accessible label. */
      label: { type: String, default: 'Rating' }
    },

    emits: ['update:modelValue'],

    setup: function (props, context) {
      var buttonTitle = computed(function () {
        if (props.modelValue > 0) {
          return props.label + ': ' + props.modelValue + '/5'
        }

        return props.label + ': not rated'
      })

      /**
       * Select a rating value.
       *
       * @param {number} value
       * @returns {void}
       */
      function select(value) {
        context.emit('update:modelValue', value)
      }

      return {
        buttonTitle: buttonTitle,
        select: select
      }
    }
  })
</script>

<style scoped>
  .rating-select-active :deep(.btn) {
    color: #f2ad5c !important;
    line-height: 1;
  }
</style>
