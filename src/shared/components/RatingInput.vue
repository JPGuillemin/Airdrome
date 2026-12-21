// RatingInput.vue
<template>
  <div class="rating-input" role="group" :aria-label="label">
    <button
      v-for="star in 5"
      :key="star"
      type="button"
      class="rating-star"
      :class="{ active: star <= modelValue }"
      :disabled="readonly"
      :title="'Rate ' + star"
      :aria-label="'Rate ' + star"
      @click.stop="select(star)"
    >
      <Icon :icon="star <= modelValue ? 'star-fill' : 'star'" />
    </button>
  </div>
</template>

<script>
  import { defineComponent } from 'vue'

  export default defineComponent({
    props: {
      /** Current rating (0-5). */
      modelValue: { type: Number, default: 0 },
      /** Disable interactions. */
      readonly: { type: Boolean, default: false },
      /** Accessible label. */
      label: { type: String, default: 'Rating' }
    },

    emits: ['update:modelValue'],

    setup: function (props, context) {
      /**
       * Set the rating; clicking the current value clears it.
       *
       * @param {number} value
       * @returns {void}
       */
      function select(value) {
        if (props.readonly) {
          return
        }

        var next = value

        if (props.modelValue === value) {
          next = 0
        }

        context.emit('update:modelValue', next)
      }

      return { select: select }
    }
  })
</script>

<style scoped>
  .rating-input {
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
    gap: 0.1rem;
  }

  .rating-star {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 0.1rem;
    border: 0;
    background: transparent;
    color: var(--theme-text-muted);
    font-size: 1rem;
    line-height: 1;
    vertical-align: middle;
    cursor: pointer;
  }

  .rating-star :deep(.icon) {
    display: block;
    vertical-align: middle;
  }

  .rating-star.active {
    color: #f2ad5c;
  }

  .rating-star:disabled {
    cursor: default;
  }
</style>
