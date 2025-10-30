<script setup>
import StarCell from "./StarCell.vue";
import {computed, ref, watch} from "vue";
import QuestionnaireList from "./QuestionnaireList.vue";

const props = defineProps({
  form: {
    type: Object,
    default: () => {
      return {
        type: null,
        productQuality: null,
        mallService: null,
        sales: null,
        design: null,
        deliver: null,
        install: null,
        questionnaireList: [],
        index: null
      }
    }
  },
  currentIndex: {
    type: Number,
    default: 0
  },
  isDisable: {
    type: Boolean,
    default: false
  }
})

const mallService = ref(null);
const emit = defineEmits(['update:form', 'on-question'])
const formValue = computed({
  get: function () {
    return props.form;
  },
  set: function (val) {
    emit('update:form', val);
  }
})
// 评分列表依次为：产品质量、商场服务、销售、设计、送货、安装
const scoreValue = computed({
  get: function () {
    // return [props.form.productQuality, props.form.mallService, props.form.sales, props.form.design, props.form.deliver, props.form.install];
    return [formValue.value.productQuality, formValue.value.mallService, formValue.value.sales, formValue.value.design, formValue.value.deliver, formValue.value.install];
  },
  set: function (val) {
    scoreValue.value = val
  }
})

let scoreValueInput = ref(scoreValue.value)

// 评分更新，如小于等于3 增加则清空问卷
watch(scoreValue, function (val) {
  val.map((value, index) => {
    if(value > 3) {
      // 问卷1，2属于评分1的问卷， 需特殊处理
      if (index === 0) {
        formValue.value.questionnaireList[0].selected = []
        formValue.value.questionnaireList[1].selected = []
        formValue.value.questionnaireList[0].textValue = ""
        formValue.value.questionnaireList[1].textValue = ""
        // 索引大1 均为商场服务子类问卷， TODO 商场评分变动暂不联动处理子类问卷答题情况
      } else if (index>1){
        formValue.value.questionnaireList[index].selected = []
        formValue.value.questionnaireList[index].textValue = ""
      }
    }
  })
  scoreValueInput.value = val
}, {immediate: true, deep: true})
// 商场维度评分作为父级联动销售、设计、送货、安装评分
watch(mallService, function (val) {
  if (!props.isDisable) {
    const resetValue =  val === 5 ? 5 : null;
    formValue.value.sales = resetValue;
    formValue.value.design = resetValue;
    formValue.value.deliver = resetValue;
    formValue.value.install = resetValue;
    formValue.value.mallService = val;
  } else {
    mallService.value = formValue.value.mallService
  }
}, {immediate: true, deep: true})

function typeName(type) {
  switch (type) {
    case 'CHUGUI':
      return "橱";
    case 'YIGUI':
      return "衣";
    case 'MUMEN':
      return "木";
    case 'WEIYU':
      return "卫";
  }
}
const listText = [
  "很不满意",
  "不太满意",
  "一般满意",
  "比较满意",
  "非常满意",
]
</script>

<template>
  <view class="evaluation-card">
    <h4>{{ typeName(form.type) }}</h4>
    <star-cell
      v-model:currentCell="formValue.productQuality"
      title="产品质量"
      :is-disable="isDisable"
    />
    <div class="text-desc">
      {{ listText[formValue.productQuality-1] }}
    </div>
    <wd-divider
      :dashed="true"
      line-color="#999999"
      style="width: 100%;margin: 5px 0 0"
    />
    <star-cell
      v-model:currentCell="mallService"
      title="商场服务"
      :is-disable="isDisable"
    />
    <div class="text-desc">
      {{ listText[mallService-1] }}
    </div>
    <star-cell
      v-model:currentCell="formValue.sales"
      title="销售"
      type="text"
      :left-flex="0.1"
      :is-disable="isDisable"
    />
    <star-cell
      v-model:currentCell="formValue.design"
      title="设计"
      type="text"
      :left-flex="0.1"
      :is-disable="isDisable"
    />
    <star-cell
      v-model:currentCell="formValue.deliver"
      title="送货"
      type="text"
      :left-flex="0.1"
      :is-disable="isDisable"
    />
    <star-cell
      v-model:currentCell="formValue.install"
      title="安装"
      type="text"
      :left-flex="0.1"
      :is-disable="isDisable"
    />
    <questionnaire-list
      v-model:list="formValue.questionnaireList"
      :score="scoreValueInput"
      :is-disable="isDisable"
    />
  </view>
</template>

<style scoped lang="scss">
.evaluation-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #FFFFFF;
  margin:0 10px 10px;
  border-radius: 6px;
  padding: 10px;
  box-sizing: border-box;
  h4{
    color: #ff771c;
  }
  .text-desc{
    font-size: 12px;
    margin-bottom: 5px;
    color: #ff771c;
  }
}
</style>
