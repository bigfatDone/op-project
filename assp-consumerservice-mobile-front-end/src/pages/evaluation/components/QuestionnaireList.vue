<script setup>
import QuestionnaireItem from "./QuestionnaireItem.vue";
import {computed, watch} from "vue";
const props = defineProps({
  type: {
    type: String,
    default: "productQuality"
  },
  list: {
    type: Array,
    default: () => []
  },
  score: {
    type: Array,
    default: () => []
  },
  isDisable: {
    type: Boolean,
    default: false
  }
})
const emitter = defineEmits(['update:list'])
const listValue = computed({
  get: function () {
    if (props.isDisable) {
      return props.list
    }
    return props.list.map((item, index) => {
      // 索引为1的时候，评分以产品质量评分为依据，商场服务父级无问卷
      if(index===1) {
        item.show =  props.score[0] !== null &&  props.score[0]<=3
      } else {
        item.show =  props.score[index] !== null &&  props.score[index]<=3
      }
      return item
    })
  },
  set: function (val) {
    emitter('update:list', val)
  }
})
</script>

<template>
  <view class="list">
    <questionnaire-item
      v-for="(_, index) in listValue"
      :key="index"
      v-model:item="listValue[index]"
      :is-disable="isDisable"
    />
  </view>
</template>

<style scoped lang="scss">
.list {
  width: 100%;
  margin-top: 20px;
  &-item {
    &__title {
      font-size: 14px;
      position: relative;
      padding-left: 8px;
      &:before {
        position: absolute;
        top: 3px;
        left: 0;
        content: "";
        display: inline-block;
        margin-right: 5px;
        height: 14px;
        width: 3px;
        background-color: #ff771c;
      }
    }
    .cell-item {
      display: flex;
      font-size: 14px;
      align-items: center;
      padding: 5px 0;
    }
  }
}
</style>