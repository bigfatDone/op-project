<template>
  <div class="ht-text" :style="textStyle">
    {{ value }}
  </div>
</template>
<script>
export default {
  name: 'HtText',
  props: {
    value: String,
    color: {
      type: String,
      default: '#666',
    },
    fontSize: {
      type: String,
      default: '12px',
    },
    justifyContent: {
      type: String,
      default: 'center',
      validator: val => {
        return ['flex-start', 'center', 'flex-end'].indexOf(val) > -1
      },
    },
  },
  computed: {
    textStyle() {
      return {
        color: this.color,
        fontSize: this.fontSize,
        justifyContent: this.justifyContent,
      }
    },
  },
}
</script>
<style lang="scss" scoped>
.ht-text {
  display: flex;
  height: 100%;
  align-items: center;
}
</style>
