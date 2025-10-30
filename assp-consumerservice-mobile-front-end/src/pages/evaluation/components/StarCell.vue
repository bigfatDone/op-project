<script setup>

import Stars from "./Stars.vue";
import {computed, onMounted, ref, watch} from "vue";

const props = defineProps(
    {
      type: {
        type: String,
        default: 'icon'
      },
      title: {
        type: String,
        default: '标题'
      },
      currentCell: {
        type: String,
        default: null
      },
      leftFlex: {
        type: Number,
        default: 0.2
      },
      isDisable: {
        type: Boolean,
        default: false
      }
    }
)
const emit = defineEmits(['update:currentCell'])
const currentValue = computed({
  get: function () {
    return props.currentCell
  },
  set: function (val) {
    // console.log('star-cell=>update:currentCell', val)
    emit('update:currentCell', val);
  },
})
</script>

<template>
  <view class="cell">
    <view
      class="cell-label"
      :style="{ flex: leftFlex}"
    >
      {{ title }}
    </view>
    <stars
      v-model:current="currentValue"
      class="cell-value"
      :style="{ flex: 1-leftFlex}"
      :type="type"
      :is-disable="isDisable"
    />
  </view>
</template>

<style scoped lang="scss">
.cell {
  width: 100%;
  display: flex;
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 10px 15px;
  &-label{
    font-size: 14px;
    flex: 0.2;
  }
  &-value{
    flex: 0.8;
  }
}
</style>