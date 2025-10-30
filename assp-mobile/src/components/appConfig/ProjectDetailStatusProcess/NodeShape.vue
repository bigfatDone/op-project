<template>
  <div class="node-shape">
    <div class="node-shape__icon">
      <div v-if="type === 'start'" class="node-shape__start"></div>
      <div v-else-if="type === 'end'" class="node-shape__end"></div>
      <div v-else :class="[`node-shape__rect${statusClassName}`]"></div>
    </div>
    <div
      :class="['line', `line${statusClassName}`]"
      :style="{ width: lineWidth }"
    ></div>
  </div>
</template>

<script>
export default {
  name: "NodeShape",
  props: {
    type: {
      type: String,
      default: () => "normal" // start, end, normal
    },
    statusClassName: {
      type: String,
      default: () => ""
    },
    lineWidth: {
      type: [String, Number],
      default: () => "0"
    }
  }
};
</script>

<style lang="scss" scoped>
.rect {
  height: 15px;
  width: 15px;
  border: solid 1px var(--status-default-color);
  -moz-transform: rotate(-45deg);
  -webkit-transform: rotate(-45deg);
  box-sizing: border-box;
}
.node-shape {
  position: relative;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  &__icon {
    z-index: 99;
    padding: 0 10px;
    background-color: #ffffff;
  }
  &__start {
    height: 15px;
    width: 15px;
    border: solid 2px var(--status-success-color);
    box-sizing: border-box;
    border-radius: 90px;
  }
  &__end {
    height: 15px;
    width: 15px;
    background-color: #666666;
    border-radius: 90px;
  }
  &__rect {
    @extend .rect;
    &__success {
      @extend .rect;
      background-color: var(--status-success-color);
      border: solid 1px var(--status-success-color);
    }
    &__padding {
      @extend .rect;
      color: var(--status--padding-color);
      border: solid 1px var(--status--padding-color);
      background-color: var(--status--padding-color);
    }
    &__danger {
      @extend .rect;
      color: var(--status--danger-color);
      border: solid 1px var(--status--danger-color);
      background-color: var(--status--danger-color);
    }
  }
}

.line {
  position: absolute;
  height: 1px;
  flex: 1;
  background-color: #999999;
  margin: 0 10px;
  top: 16px;
  left: 16px;
  &__success {
    background-color: var(--status-success-color);
  }
  &__padding {
    background-color: var(--status--padding-color);
  }
  &__danger {
    background-color: var(--status--danger-color);
  }
}
</style>
