<script setup>
import {computed, ref, watch} from "vue";
const props = defineProps({
  item: {
    type: Object,
    default: () => {
      return {
        title: "",
        label: null,
        option: [],
        type: 'CHECKBOX',
        value: [],
        textValue: ""
      }
    }
  },
  isDisable: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(["update:item"])
const a = ref(0)
const questionnaireItem = computed({
  get: function () {
    return props.item
  },
  set: function (val) {
    console.log(val)
    emit("update:item", val)
  }
})
watch(questionnaireItem, function (value) {
  questionnaireItem.value = value
}, {immediate: true, deep: true})
</script>

<template>
  <view
    v-if="questionnaireItem.type==='CHECKBOX' && questionnaireItem.show"
    class="list-item"
  >
    <view class="list-item__title">
      {{ questionnaireItem.title }}
    </view>
    <view
      class="cell-item"
    >
      <view
        v-if="questionnaireItem.label"
        class="cell-item__label"
      >
        {{ questionnaireItem.label }}：
      </view>
      <view>
        <wd-checkbox-group
          v-model="questionnaireItem.selected"
          color="#ff771c"
          inline
        >
          <wd-checkbox
            custom-class="checkbox"
            v-for="(item, index) in questionnaireItem.option"
            :key="index"
            shape="square"
            size="large"
            active-color="#ff771c"
            :custom-style="{marginBottom: '8px', marginRight: '15px'}"
            :name="item"
            v-model="questionnaireItem.option[index]"
            :disabled="isDisable"
          >{{item}}</wd-checkbox>
        </wd-checkbox-group>
      </view>
    </view>
    <wd-textarea
      v-if="questionnaireItem.selected.includes('其他')"
      v-model="questionnaireItem.textValue"
      placeholder="请输入内容"
      :disabled="isDisable"
      :maxlength="240"
      show-word-limit
    />
  </view>
  <view
    v-if="questionnaireItem.type==='INPUT' && questionnaireItem.show"
    class="list-item"
  >
    <view class="list-item__title">
      {{ questionnaireItem.title }}
    </view>
    <wd-textarea
      v-model="questionnaireItem.textValue"
      placeholder="请输入内容"
      :disabled="isDisable"
      :maxlength="240"
      clearable
      show-word-limit
    />
  </view>
</template>

<style scoped lang="scss">
.list-item {
  margin-bottom: 15px;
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
      flex: 1;
      &__label{
        width: 45px;
      }
      &__value {
      }
    }
}
.checkbox{
  :deep(.wd-checkbox__shape) {
    color: var(--primary-color) !important;
  }
}
:deep(.is-inline) {
  margin-bottom: 3px !important;
  margin-right: 15px !important;
}
:deep(.wd-textarea) {
  border: solid 1px #cccccc;
  border-radius: 6px;
  overflow: hidden;
  margin: 10px 0;
}
</style>
