<template>
  <view class="detail">
    <template v-if="hasPermissionShow && !isLoading">
      <view class="detail-top">
        <view class="star-list">
          <wd-icon
            v-for="(item, index) in comment"
            :key="item"
            name="star-on"
            size="32px"
            :color="(index+1 <= score && score!==null) ? '#ff771c' : '#DBDBDB'"
            @click="setScore(index+1)"
          />
        </view>
        <view class="title">
          {{ comment[score-1] }}
        </view>
        <view class="description">
          尊敬的客户：感谢您购买欧派家居集团产品，请结合您的服务过程，对售后服务进行评价，以便我们更好的改进服务。
        </view>
      </view>
      <view
        v-for="(item, index) in questions"
        :key="index"
        class="question"
      >
        <view class="question-title">
          <text
            v-if="item.required"
            style="color: red;font-weight: 600;"
          >
            *
          </text>{{ index+1 }}.{{ item.topic }}
        </view>
        <block v-if="item.topicType === 'RADIO'">
          <wd-radio-group v-model="questions[index].selectedQuestionnaireItemId"
                          shape="dot"
                          :disabled="isDisable"
                          inline>
            <wd-radio v-for="(questionnaireItem, _index) in item.questionnaireItemList"
                      :value="questionnaireItem.id"
                      :key="`${index}-${_index}`">{{ questionnaireItem.description }}</wd-radio>
          </wd-radio-group>
        </block>
        <block v-if="item.topicType === 'INPUT'">
          <wd-textarea
            v-if="!isDisable"
            v-model="questions[index].answerContent"
            placeholder="请输入内容"
          />
          <view class="answerContent" v-else>{{questions[index].answerContent || "暂无内容"}}</view>
        </block>
      </view>
      <view class="button-group">
        <wd-button
          type="primary"
          style="width: 100%;"
          color="#333333"
          plain
          @click="back"
        >返回</wd-button>
        <wd-button
          v-if="!isDisable"
          type="primary"
          style="width: 100%;"
          @click="onsubmit"
        >
          提交
        </wd-button>
      </view>
    </template>
    <empty-holder
      v-else
      :is-loading="isLoading"
      mode="page"
    />
  </view>
  <wd-toast />
</template>

<script setup>
import {nextTick, onMounted, ref, unref} from "vue";
import {__GET, __POST} from "../../service/request";
import {onLoad, onShow} from "@dcloudio/uni-app";
import {useUserStore} from "../../stores/user";
import EmptyHolder from "../../components/EmptyHolder.vue";
import {compatibleBack} from "../../utils/uni";
import {useToast} from "wot-design-uni";
const score = ref(null)
const questions = ref([])
const comment = ref(['很不满意','不太满意','一般满意','比较满意','非常满意'])
const userStore = useUserStore()
const isLoading = ref(false);
const toast = useToast()
const selectedQuestionnaireItemId = ref("")

onMounted(() => {
})

function setScore(item) {
  if (isDisable.value) return;
  if (item === 1 && score.value === 1) {
    score.value = null
  } else {
    score.value = item
  }
}

function back() {
    compatibleBack()
}

const isDisable = ref(false)

const query = ref(null)
onLoad((_query) => {
  query.value = _query
})

onShow(async () => {
  uni.showLoading()
  isLoading.value = true
  await getQuestionnaireList()
  await getDetail(query.value.id)
  isLoading.value = false
  uni.hideLoading()
})

async function getQuestionnaireList() {
  const { status, data } = await __GET('/behaviorcenter/evaluate/getQuestionnaireList',{evaluatedType: 'CONSUMERSERVICE_ORDER'})
  if (status) {
    questions.value = data.map(item => {
      item.selectedQuestionnaireItemId = ""
      item.answerContent = ""
      return item
    })
  }
}
const hasPermissionShow = ref(false)
async function getDetail(orderId) {
  const { status, data } = await __GET(`/consumerservice/order/evaluate/${orderId}/detail`,{})
  hasPermissionShow.value = status && userStore && userStore.userInfo && data.order.customerId === userStore.userInfo.customerId;
  if(!hasPermissionShow.value){
    uni.showToast({ icon: 'none', title:'您不具有该单据的权限！', duration: 2000, complete: () => back()})
  }
  await nextTick(() => {
      isDisable.value = data.score !== null;
  })
  if (status && data.score !== null) {
    questions.value = data.questionnaireEvaluateList
    score.value = data.score
  }
}

async function onsubmit() {
  if (score.value === null) {
    return uni.showToast({ icon: "none", title: '请选择星星打分哦！'})
  }
  const notFilledIndex = questions.value.findIndex(_q => ( (!_q.selectedQuestionnaireItemId && _q.topicType === 'RADIO') || (_q.topicType === 'INPUT' && !_q.answerContent)) && _q.required)
  if (notFilledIndex !== -1) {
    return uni.showToast({ icon: 'none', title: `第【${notFilledIndex+1}】个未填写/选择！`})
  }
  const { status, message } = await __POST('/consumerservice/order/evaluate/create',{
    orderId: query.value.id,
    score: score.value,
    questionnaireEvaluateList: questions.value.map(_q => {
      return {
        questionnaireId: _q.id,
        selectedQuestionnaireItemId: _q.topicType === 'RADIO' ? _q.selectedQuestionnaireItemId : null,
        answerContent: _q.topicType === 'RADIO' ? null : _q.answerContent,
      }
    })
  })
  if (!status) {
    return uni.showToast({ icon: 'none', title: message || `评价失败了，稍后再试试！`})
  }

  uni.showToast({ title: `评价成功！`})
  setTimeout(() => {
    back()
  }, 300)
}
</script>

<style lang="scss">
page {
  background-color: #f5f5f5;
}
</style>
<style lang="scss" scoped>
.detail {
  &-top {
    background-color: #ffffff;
    .star-list {
      display: flex;
      justify-content: center;
      padding: 20px 0;
      gap: 15px;
    }
    .title {
      height: 25px;
      font-size: 18px;
      font-weight: 400;
      color: #333333;
      line-height: 25px;
      text-align: center;
    }
    .description {
      padding: 10px 25px 20px;
      font-size: 12px;
      font-weight: 400;
      color: #666666;
      line-height: 18.5px;
    }
  }
  .question {
    display: flex;
    flex-direction: column;
    border-radius: 6px;
    background-color: #ffffff;
    margin: 8px 12px 0;
    padding: 18px 12px;
    box-sizing: border-box;
    &-title {
      font-size: 14px;
      font-weight: 500;
      color: #333333;
      line-height: 22px;
      margin-bottom: 8px;
    }
  }

  .button-group {
    display: flex;
    padding: 24px 12px;
    justify-content: space-between;
    gap: 12px;
    flex: 1;
  }
}

:deep(.wd-textarea) {
  border: solid 1px #cccccc;
  border-radius: 6px;
  overflow: hidden;
  margin: 10px 0;
}
:deep(.is-disabled .wd-radio__shape::before) {
  background-color: var(--primary-color) !important;
}
:deep(.is-disabled .wd-radio__label) {
  color: #333333 !important;
}
.answerContent{
  background-color: #f5f5f5;
  font-size: 14px;
  padding: 6px 10px;
  font-weight: 400;
  color: #333333;
}
</style>
