<template>
  <view class="page">
    <empty-holder
      v-if="!detail && !isLoading"
      mode="data"
      style="height: 80vh;"
      tip="数据加载失败了哦~"
    />
    <view
      v-else
      class="page-content"
    >
      <wd-cell
        title="合同号信息"
        :border="false"
      />
      <view
        v-if="detail"
        class="order-info"
      >
        <view
          class="order-title"
          @click="oncollapse"
        >
          <view class="order-title__left">
            <wd-icon
              :name="assets.shop"
              size="28px"
              color="#F76B1C"
            />
            <text>订购门店：{{ detail.shopName || "暂无" }}</text>
          </view>
          <wd-icon
            :name="!showCollapse? 'arrow-down' : 'arrow-up'"
            size="16px"
            color="#666666"
          />
        </view>
        <wd-transition
          :show="showCollapse"
          mode="fade"
        >
          <view class="order-info__detail">
            <view class="list-item__cell">
              <wd-icon
                name="location"
                size="18"
                color="#666666"
              />
              <text>我的地址：{{ detail && (detail.customerRegionText + detail.customerAddress) }}</text>
            </view>
            <view class="list-item__cell">
              <wd-icon
                name="clock"
                size="16"
                color="#666666"
              />
              <text>合同签订：{{ detail && dateFormat(detail.contractSignTime, 'YYYY-MM-DD HH:mm:ss') }}</text>
            </view>
            <view class="list-item__cell">
              <wd-icon
                name="app"
                size="18"
                color="#666666"
              />
              <text v-if="detail">
                订购品类：{{ categoryName(detail) }}
              </text>
            </view>
            <view
              class="list-item__cell"
              style="color: #999999;justify-content: space-between;align-items: flex-start;"
            >
              <text>单号：{{ `${detail.serviceOrderNo}-${detail.mainContractNo}` }}</text>
              <text
                style="color: #7C8DBB;padding-left: 10px;width: 40px;"
                @click="uniSetClipboardData(`${detail.serviceOrderNo}-${detail.mainContractNo}`)"
              >
                复制
              </text>
            </view>
            <view
              class="list-item__cell"
              style="color: #999999;"
            >
              <text>售服单：{{ detail.orderNo }}</text>
              <text
                style="color: #7C8DBB;padding-left: 10px"
                @click="uniSetClipboardData(detail.orderNo)"
              >
                复制
              </text>
            </view>
          </view>
        </wd-transition>
      </view>
      <form
        v-if="detail"
      >
        <wd-cell
          title="联系信息"
          :border="false"
        />
        <wd-cell-group class="form-sub-box" border>
          <wd-cell
            class="datepicker"
            title="期望联系时间段:"
            placeholder="请填写"
            :border-bottom="true"
            label-width="120px"
          >
            <view class="datetime-box">
              {{ dateFormat(detail.acceptContactDtStart, 'YYYY-MM-DD HH:mm:ss') }} ~ {{ dateFormat(detail.acceptContactDtEnd , 'YYYY-MM-DD HH:mm:ss') }}
            </view>
          </wd-cell>
          <wd-cell
            title="联系人:"
            :border-bottom="true"
          >
            <view style="text-align: right;width: 100%;">
              {{ detail.customerName }}
            </view>
          </wd-cell>
          <wd-cell
            title="联系电话:"
            :border-bottom="true"
          >
            <view style="text-align: right;width: 100%;">
              {{ detail.customerMobile }}
            </view>
          </wd-cell>
          <wd-cell
            title="其他联系电话:"
          >
            <view style="text-align: right;width: 100%;">
              {{ detail.customerStandbyMobile || "暂无" }}
            </view>
          </wd-cell>
        </wd-cell-group>
        <wd-cell
          title="问题描述"
          :border="false"
        />
        <view class="form-card">
          <view
            v-if="detail.orderType"
            class="button-list"
          >
            <view :class="['button-list__item', detail.orderType.split('|').includes('质量类')? 'button-list__item-active' : '']">
              <wd-icon
                :name="assets['quality-mini']"
                size="14px"
              />
              <view style="margin-left: 5px;">质量类</view>
            </view>
            <view :class="['button-list__item', detail.orderType.split('|').includes('服务类')? 'button-list__item-active' : '']">
              <wd-icon
                :name="assets['service-mini']"
                size="14px"
              />
              <view style="margin-left: 5px;">服务类</view>
            </view>
          </view>
          <wd-cell title="购买类型-产品分类:" custom-class="category-cell">
            <view
              style="display: flex;justify-content: flex-end;align-items: center;"
            >
              <view style="font-size: 14px;color: #666666;">
                {{ setCategoryToString(detail.goodsCategory).split(',').join('、') }}
              </view>
            </view>
          </wd-cell>
          <template v-if="detail.otherCategory && detail.otherCategory === CDBH">
            <wd-cell custom-class="category-cell" title="产品型号" :value="detail.productModel"/>
          </template>
          <template v-if="detail.otherCategory && detail.otherCategory === ZNMT">
            <wd-cell title="其他品类" :value="toText(detail.otherCategory)"/>
            <wd-cell title="产品型号" :value="detail.productModel"/>
            <wd-cell title="追溯码" :value="detail.serialNumber"/>
            <view class="cell-title">
              拍照喷码区上传:
            </view>
            <op-album v-if="detail && detail.orderAttachmentList"
                      :urls="filterFileByAttachmentType(detail.orderAttachmentList, 'IMAGE',  'QR_CODE')" />
          </template>
          <view class="service-box" v-if="detail.label">
            <view class="cell-title">
              选择服务问题标签:
            </view>
            <view
              class="service-box__tags"
            >
              <wd-tag
                v-for="(label, index) in detail.label.split('|')"
                :key="index"
                type="primary"
                round
              >{{label}}</wd-tag>
            </view>
          </view>
          <view class="cell-title">
            问题描述:
          </view>
          <view class="description">
            {{ detail.description }}
          </view>
          <view class="cell-title">
            语音附件:
          </view>
          <Radio
            ref="radioRef"
            :can-delete="false"
            :audios="detail.orderAttachmentList && detail.orderAttachmentList.filter(_ => _.attachmentType==='AUDIO')"
          />
          <view class="cell-title">
            照片附件:
          </view>
          <op-album v-if="detail && detail.orderAttachmentList"
                    :urls="filterFileByAttachmentType(detail.orderAttachmentList, 'IMAGE')" />
          <wd-cell
            title="视频附件:"
          />
          <op-album v-if="detail && detail.videos"
                    :urls="detail.videos" />
        </view>
          <wd-cell
            title="补充内容"
            :border="false"
          />
          <view class="form-card">
            <view
              v-for="(item, index) in detail.orderAppendContentList"
              :key="index"
            >
              <view style="line-height: 30px;font-size: 14px;">
                {{ dateFormat(item.createDt, 'YYYY-MM-DD HH:mm:ss') }}
              </view>
              <view class="description">
                {{ item.appendContent }}
              </view>
              <template v-if="filterFileByAttachmentType(item.attachmentList, 'IMAGE').length">
                <wd-cell
                  title="照片附件:"
                />
                <op-album :urls="filterFileByAttachmentType(item.attachmentList, 'IMAGE')" />
              </template>
              <template v-if="filterFileByAttachmentType(item.attachmentList, 'VIDEO').length"
              >
                <wd-cell title="视频附件:" />
                <op-album :urls="filterFileByAttachmentType(item.attachmentList, 'VIDEO')" />
              </template>
              <wd-divider
                :dashed="true"
              />
            </view>
          </view>
        <view
          v-if="orderProcessRecord && orderProcessRecord.length"
          style="padding: 12px;background: #FFFFFF;margin: 12px; border-radius: 6px;"
        >
          <wd-steps
            class="steps"
            :active="orderProcessRecord.length"
            active-color="#ff771c"
            vertical
          >
            <wd-step
              v-for="(item, orderProcessIndex) in orderProcessRecord"
              :key="orderProcessIndex"
              descriptionSlot
              title-slot
            >
              <template #title>
                <view style="font-size: 12px;color: #333333;">
                  {{ dateFormat(item.createDt, 'YYYY-MM-DD HH:mm:ss') }}
                </view>
                <view style="line-height: 28px;font-size: 14px;color: #333333;">
                  {{ item.handler }}[{{ item.handlerType }}]
                  <text style="padding-left: 5px;">
                    {{ item.processTitle }}
                  </text>
                </view>
                <view style="color: #333333;font-size: 14px;">
                  {{ item.processContent }}
                </view>
              </template>
            </wd-step>
          </wd-steps>
        </view>
        <safe-bottom />
      </form>
      <PreviewVideo
        :show="showVideo"
        :current-video="currentVideo"
        @onclose="showVideo=false"
      />
    </view>
    <view
      id="bottom"
    />
  </view>
</template>

<script setup>
import {ref} from "vue";
import {onLoad, onShow, onUnload} from "@dcloudio/uni-app";
import safeBottom from "../../components/safe-bottom/safe-bottom.vue";
import {__GET} from "../../service/request";
import Radio from "../../components/Radio.vue";
import {dateFormat, fullOssUrl} from "../../utils/format";
import PreviewVideo from "../../components/PreviewVideo.vue";
import EmptyHolder from "../../components/EmptyHolder.vue";
import OpAlbum from "../../components/op-album/op-album.vue";
import {CDBH, toText, ZNMT} from "./components/constant";
import {__DEV__} from "../../utils/constant";
const showCollapse = ref(true)
setTimeout(() => {showCollapse.value = false}, 100)
const show = ref(false)
const isLoading = ref(false)
const showVideo = ref(false)
const detail = ref(null)
const currentVideo = ref(null)
const scrollTop = ref(0)
const queryValue = ref(null)

onLoad((query) => {
  queryValue.value = query
  fetchData(query.id)
  fetchOrderProcessRecord(query.id)
})

async function fetchData(id) {
  isLoading.value = true
  const { status, data} = await __GET(`/consumerservice/order/${id}/detail`, { type: 'GROUP'}).finally(() => {
    isLoading.value = false
  })
  if (status && data) {
    let videos = data.orderAttachmentList.filter(_ => _.attachmentType==='VIDEO')
    if (videos && videos.length) {
      videos = videos.map(img => {
        return {
          ...img,
          url: fullOssUrl(img.ossKey+'?x-oss-process=video/snapshot,t_10000,m_fast'),
          source: fullOssUrl(img.ossKey),
        }
      })
    }
    detail.value = {...data, videos}
  }
}

function oncollapse() {
  showCollapse.value = !showCollapse.value
}
// 分类对象转字符串 [一级分类]-[二级分类]
function setCategoryToString(data) {
  let _data = []
  try {
    if (typeof data === 'string') {
      _data = JSON.parse(data)
    }
    return _data.map(_item => {
      return _item.children.map(_child => _item.label + '-' + _child.label).join(',')
    }).join(',')
  } catch (e) {
    return data
  }
}
// 处理记录列表
const orderProcessRecord = ref([])
function fetchOrderProcessRecord(orderId) {
  __GET(`/consumerservice/orderProcessRecord/${orderId}`)
      .then(({ status, data }) => {
        orderProcessRecord.value = data
      })
}

function onVideo(item) {
  showVideo.value = true
  currentVideo.value = item.source
}
// 从微信和短信进入定位到记录位置
onShow(() => {
    if (queryValue.value && queryValue.value.pageType && queryValue.value.pageType==='message') {
        setTimeout(() => {
            uni.pageScrollTo({
                selector: "#bottom",
                duration: 300,
                complete: function (value) {
                    console.log(value)
                }
            });
        }, 200)
    }
})

const radioRef = ref('radioRef')

onUnload(() => {
  // 检查是否有播放音频，离开页面需要销毁实例
  if (radioRef.value && radioRef.value.destroyInstance && typeof radioRef.value.destroyInstance === 'function') {
    radioRef.value.destroyInstance()
  }
})

function filterFileByAttachmentType(attachmentList, attachmentType, businessType='CUSTOMER') {
    if (!attachmentList || !Array.isArray(attachmentList)) return  []
    attachmentList =  attachmentList.filter(_ => _.attachmentType===attachmentType)
    if(businessType) {
      attachmentList = attachmentList.filter(_ => _.businessType===businessType)
    }
    if (attachmentType==='VIDEO') {
        return attachmentList.map(img => {
            return {
                ...img,
                url: fullOssUrl(img.ossKey+'?x-oss-process=video/snapshot,t_10000,m_fast'),
                source: fullOssUrl(img.ossKey),
            }
        })
    } else {
        return attachmentList.map(_ => {
            _.img = fullOssUrl(_.ossKey)
            return _
        })
    }
}

function categoryName(item) {
  if(item.otherCategory) {
    const forTest = (__DEV__? `${item.categoryName}-` : '')
    if(item.otherCategory === CDBH) {
      return forTest+"厨电百货"
    }
    if(item.otherCategory === ZNMT) {
      return forTest+"智能马桶"
    }
  }
  return item.brandName + item.categoryName
}
</script>
<style lang="scss">
page{
  background-color: #f5f5f5;
}
</style>
<style lang="scss" scoped>
.pageScroll {
  height: 100vh;
}
.page {
  &-content {
    padding-bottom: 64px;
  }
  ::v-deep .uv-cell__title-text {
    font-size: 12px;
  }
  ::v-deep .uv-cell__body {
    padding: 5px 15px;
  }
  .order-info {
    border-radius: 6px;
    overflow: hidden;
    margin: 0 12px 5px;
    &__detail {
      padding-left: 20px;
      background-color: #FFFFFF;
      padding-bottom: 12px;
      .list-item__cell {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 12px;
        color: #666666;
        line-height: 26px;
      }
    }
  }
  .order-title {
    background-color: #ffffff;
    padding: 10px;
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
    justify-content: space-between;
    &__left {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  }
}
.title{
  background-color: #ffffff;
  display: flex;
}
.form-sub-box{
  background-color: #ffffff;
  padding: 0;
  margin: 0 12px;
  border-radius: 6px;
  box-sizing: border-box;
  .datetime-box {
    display: flex;
    justify-content: flex-end;
    width: 100%;
    align-items: center;
    padding: 10px 0;
    font-size: 12px;
    line-height: 12px;
  }
}
.form-card {
  background-color: #ffffff;
  padding: 10px 15px;
  margin: 0 12px 12px;
  border-radius: 6px;
}

.button-list{
  display: flex;
  &__item {
    width: 100px;
    height: 32px;
    border-radius: 4px;
    font-size: 14px;
    color: #ff771c;
    display: flex;
    border: solid 1px #ff771c;
    justify-content: center;
    align-items: center;
    margin-right: 10px;
    ::v-deep .uv-icon {
      margin-right: 10px;
    }
    &-active {
      background-color: #ff771c !important;
      color: #FFFFFF;
      ::v-deep .uv-icon {
        margin-right: 10px;
        color: #FFFFFF !important;
      }
    }
  }
}
.goods-category {
  ::v-deep .uv-form-item__body__left {
    align-items: flex-start;
    width: 140px !important;
    .uv-form-item__body__left__content{
      padding-right: 5px;
    }
  }

}
.cell-title {
  font-size: 14px;
  color: #333333;
  padding-bottom: 10px;
  padding-top: 5px;
}
.service-box {
  padding: 0 0 12px;
  &__title {
    font-size: 14px;
    color: #333333;
    padding-bottom: 10px;
    padding-top: 5px;
  }
  &__tags {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    :deep(.wd-tag) {
      margin: 0 8px 8px 0;
      font-size: 12px;
    }
  }
}
::v-deep .service-box .uv-icon__icon {
  font-size: 10px !important;
}
::v-deep .form-sub-box .uv-form-item .uv-form-item__body {
  padding: 5px 0;
}

.img-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  .img-item {
    position: relative;
    ::v-deep .uv-icon {
      position: absolute;
      z-index: 99;
      left: 45px;
      top: 45px;
    }
  }
}
.wd-icon-play-circle {
  position: absolute;
  z-index: 99;
  left: 38px;
  top: 38px;
  font-size: 28px;
}
.description {
  word-break: break-all;
  font-size: 14px;
  line-height: 24px;
  padding: 6px 5px;
  border-radius: 4px;
  color: #4c4c4c;
  font-weight: 600;
  background-color: #f5f5f5;
}
:deep(.wd-cell) {
   background-color: transparent !important;
 }
:deep(.category-cell) {
  padding: 0;
}
.slot-img {
  height: 36px;
  width: 36px;
  border-radius: 4px;
}

</style>
