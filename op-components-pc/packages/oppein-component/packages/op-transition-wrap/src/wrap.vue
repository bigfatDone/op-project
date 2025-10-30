<template>
  <TransitionWrap>
    <div v-if="display" style="position: relative">
      <slot></slot>
      <svg-icon class="up-icon" icon-class="transition-up" @click="display = false"></svg-icon>
    </div>
  </TransitionWrap>
</template>
<script>
import TransitionWrap from './transition'
export default {
  name: 'TranstitionWrap',
  components: {
    TransitionWrap
  },
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    display: {
      set(val) {
        this.$emit('input', val)
      },
      get() {
        return this.value
      }
    }
  }
}
</script>
<style lang="postcss">
.up-icon {
  position: absolute;
  left: 50%;
  cursor: pointer;
}
</style>
