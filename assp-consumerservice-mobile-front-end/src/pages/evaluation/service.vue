<script setup>
import {nextTick, reactive, ref} from "vue";
import EvaluationCard from "./components/EvaluationCard.vue";
import {__GET, __POST} from "../../service/request";
import {onLoad, onShow} from "@dcloudio/uni-app";
import {useUserStore} from "../../stores/user";
import {compatibleBack} from "../../utils/uni";
import Questionnaire from "./components/questionnaire";
import EmptyHolder from "../../components/EmptyHolder.vue";
import {fullOssUrl} from "../../utils/format";
import {__DEV__} from "../../utils/constant";
import {useToast} from "wot-design-uni";

const toast = useToast()
const isLoading = ref(false);
const buttonLoading = ref(false);
const installOrder = ref(null)
function previewImage(current) {
  if (!installOrder.value) return
  uni.previewImage({
    current,
    indicator: true,
    urls: installOrder.value.installPictures,
  })
}
// 初始化表单数据结构
const type = ['CHUGUI', 'YIGUI', 'MUMEN', 'WEIYU'];
function initEvaluationList(typeList) {
  return  typeList.map((_type, index) => {
    const categoryQList = Questionnaire.productQuality[_type]
    const questionnaireList = [...categoryQList, ...Questionnaire.mallService]
    return {
      index,
      type: _type,
      productQuality: null,
      mallService: null,
      sales: null,
      design: null,
      deliver: null,
      install: null,
      questionnaireList,
    }
  })
}
let evaluationList = ref([])
const a =ref(0)

const userStore = useUserStore()
// 获取路由携带参数
const id = ref(null)
onLoad(function (query) {
  id.value = query.id
})
onShow(function () {
  id.value && getDetail(id.value)
})
// 是否为本人的评价单
const hasPermissionShow = ref(false)
const isDisable = ref(false)
// 评价详情获取
async function getDetail(installOrderId) {
  isLoading.value = true
  const { status, data } = await __GET(`/consumerservice/installOrder/${installOrderId}/evaluate/detail`,{})
      .finally(() => {
        isLoading.value = false
      })
  if (__DEV__) {
    hasPermissionShow.value = true
  } else {
    hasPermissionShow.value = status && userStore && userStore.userInfo && data.installOrder.customerId === userStore.userInfo.customerId;
    if(!hasPermissionShow.value){
      uni.showToast({ icon: 'none', title:'您不具有该单据的权限！', duration: 2000, complete: () => compatibleBack()})
    }
  }
  if (status) {
    // 安装图片相册
    data.installOrder.installPictures = data.installOrder.installPictures.map(_ => fullOssUrl(_.ossKey))
    installOrder.value = data.installOrder
    // 初始化怕评价表单数据
    if (data && data.evaluateDate) {
      isDisable.value = true
      const serviceEvaluateList = data.serviceEvaluateList.map(_ => {
        _.questionnaireList.map(item => {
          item.show = true
          return item
        })
        return _
      })
      await nextTick(() => {
        evaluationList.value = reactive(serviceEvaluateList);
      })
    } else {
      const categories = data.installOrder.categorys.replaceAll('category_', '').toUpperCase().split(',').filter(_ => type.includes(_))
      const _evaluationList = JSON.parse(JSON.stringify(initEvaluationList(categories)))
      await nextTick(() => {
        evaluationList.value = reactive(_evaluationList);
      })
    }
  }
}
// 目前支持的品类
function typeName(type) {
  switch (type) {
    case 'CHUGUI':
      return "橱柜";
    case 'YIGUI':
      return "衣柜";
    case 'MUMEN':
      return "木门";
    case 'WEIYU':
      return "卫浴";
  }
}
// 返回兼容操作
function back() {
  compatibleBack()
}
// 发起评价
async function doEvaluate() {
  buttonLoading.value = true
  const categories = evaluationList.value.map(_ => _.type)
  const hasBlank = evaluationList.value.map(_ => {
    return [_.productQuality, _.mallService, _.sales, _.design, _.deliver, _.install]
  })
  const type = ['产品质量', '商场服务', '设计', '销售', '送货', '安装']
  const coordinate = hasBlank.map((p, x) => {
    return p.map((s, y) => {
      return {message: `${typeName(categories[x])}卡片，${type[y]}评分未打分`, status: s}
    })
  }).flat().filter(_ => !_.status)
  if (coordinate.length) {
    buttonLoading.value = false
    return toast.show(coordinate[0].message);
  }
  isLoading.value = true
  // 踢出评分大于3的问卷
  const _evaluationList = evaluationList.value.map(_e => {
    _e.questionnaireList =  _e.questionnaireList.filter(_q => _q.show)
    return _e
  })
  const { status, message } = await __POST('/consumerservice/installOrder/evaluate', {
    installOrderId: id.value,
    serviceEvaluateList: _evaluationList
  }).finally(() => {
    buttonLoading.value = false
  })
  if (!status) {
    buttonLoading.value = false
    return toast.show(message || "提交失败，稍后再试试！");
  }
  toast.show(`评价成功！`)
  setTimeout(() => {
    compatibleBack(true)
  }, 300)
}
</script>

<template>
  <view
    v-if="hasPermissionShow && !isLoading"
    class="evaluation-service"
  >
    <view
      v-if="installOrder && installOrder.installPictures"
      class="evaluation-service__top"
    >
      <view class="title">
        您的安装效果图
      </view>
      <view class="album">
        <view class="right-icon">
          <wd-icon name="arrow-left" />
        </view>
        <view class="img-list">
          <view
            v-for="(item, index) in installOrder.installPictures"
            :key="item"
            class="img-item"
            @click="previewImage(index)"
          >
            <wd-img
              :src="item"
              height="100"
              width="100"
              radius="6"
            />
          </view>
        </view>
        <view class="right-icon">
          <wd-icon name="arrow-right" />
        </view>
      </view>
    </view>
    <template v-if="evaluationList && evaluationList.length">
      <evaluation-card
        v-for="(_, index) in evaluationList"
        :key="index"
        v-model:form="evaluationList[index]"
        :current-index="index"
        :is-disable="isDisable"
      />
      <div
        v-if="!isDisable"
        class="action-button"
      >
        <wd-button
          type="primary"
          :disabled="buttonLoading"
          @click="doEvaluate"
          block
        >
          提交
        </wd-button>
      </div>
    </template>
  </view>
  <empty-holder
    v-else
    :is-loading="isLoading"
    mode="page"
    @click="back"
  />
  <wd-toast />
</template>
<style>
:root {
  --background-color: #f3f3f3;
}
page{
  background-color: #f3f3f3;
}
</style>
<style lang="scss" scoped>
.evaluation-service{
  display: flex;
  flex-direction: column;
  width: 100%;
  &__top {
    margin: 10px;
    background-color: #FFFFFF;
    border-radius: 6px;
    .title{
      padding: 15px 0 15px 15px;
      font-size: 14px;
      font-weight: 500;
    }
    .album {
      padding: 0 0 14px;
      display: flex;
      box-sizing: border-box;
      flex-direction: row;
      .img-list {
        display: flex;
        flex-direction: row;
        overflow-x: auto;
        width: calc(100% - 40px);
        border-radius: 6px;
        background-color: #f3f3f3;
        height: 100%;
        padding: 7px;
        .img-item {
          width: 100px;
          height: 100px;
          border-radius: 6px;
          margin-right: 10px;
        }
      }
      .right-icon{
        width: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }
  }
}
.action-button {
  padding: 15px;
  @supports (padding-bottom: env(safe-area-inset-bottom)) {
    padding-bottom: calc(env(safe-area-inset-bottom) + 15px);
  }
  @supports not (padding-bottom: env(safe-area-inset-bottom)) {
    padding-bottom: 15px;
  }
}

:deep(.is-textarea) {
  border: solid 1px #bcbcbc;
  border-radius: 6px;
  overflow: hidden;
  margin: 10px 0;
}
</style>
