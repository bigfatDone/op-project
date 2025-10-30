<script setup>
import {computed} from "vue";

const props = defineProps({
  type: {
    type: String,
    default: 'icon'
  },
  current: {
    type: String,
    default: null
  },
  isDisable: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:current'])
const isDisableValue = computed({
  get: function () {
    return props.isDisable
  }
})
const currentValue = computed({
  get: function () {
    return props.current
  },
  set: function (val) {
    emit('update:current', val);
  },
})
const listText = [
  "很不满意",
  "不太满意",
  "一般满意",
  "比较满意",
  "非常满意",
]
function onclick(index) {
  if (isDisableValue.value) return
  if (index === currentValue.value) {
    currentValue.value = null;
  } else  {
    currentValue.value = index;
  }
}
</script>

<template>
  <view class="star-list">
    <template v-if="props.type === 'icon'">
      <wd-icon
        v-for="(_, index) in Array(5)"
        :key="index"
        :name="currentValue >= (index+1)? 'star-on' : 'star'"
        size="30px"
        :color="currentValue >= (index+1)? '#ff771c' : '#999999'"
        @click="onclick(index+1)"
      />
    </template>
    <template v-if="props.type === 'text'">
      <span
        v-for="(_, index) in Array(5)"
        :key="index"
        :class="[currentValue === (index+1)? 'span-active' : 'span']"
        @click="onclick(index+1)"
      >{{ listText[index] }}</span>
    </template>
  </view>
</template>

<style scoped lang="scss">
.star-list {
  display: flex;
  width: 100%;
  justify-content: space-evenly;
  .span{
    font-size: 10px;
    background-color: #f3f3f3;
    color: #ff771c;
    padding: 5px;
    border-radius: 3px;
    &-active {
      padding: 5px;
      font-size: 10px;
      background-color: #ff771c;
      color: #FFFFFF;
      border-radius: 3px;
    }
  }
}
</style>
