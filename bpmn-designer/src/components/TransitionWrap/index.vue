<template>
  <TransitionWrap>
    <div v-if="display" class="relative">
      <slot></slot>
      <svg-icon
        class="absolute bottom-3 left-1/2 cursor-pointer"
        @click="display = false"
        icon-class="transition-up"
      ></svg-icon>
    </div>
  </TransitionWrap>
</template>
<script>
import TransitionWrap from './transition';

export default {
  components: {
    TransitionWrap,
  },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    display: {
      set(val) {
        this.$emit('input', val);
      },
      get() {
        return this.value;
      },
    },
  },
};
</script>
