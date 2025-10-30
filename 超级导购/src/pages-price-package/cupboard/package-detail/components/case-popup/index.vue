<template>
  <view class="package-detail__case-popup bottom-btn-safe-padding-bottom">
    <!-- 更多选项弹窗 -->
    <u-popup :show="showPopup" :closeOnClickOverlay="true" :safeAreaInsetBottom="false" @close="close" mode="bottom" bgColor="transparent">
      <view class="popup-close-box" @click="close">
        <view class="popup-close">
          <u-icon name="close" size="25" color="#fff"></u-icon>
        </view>
      </view>
      <view>
        <scroll-view scroll-y :scroll-with-animation="true" :scroll-anchoring="true" class="op-flex-1 op-bg-fff" style="height: 75vh">
          <view class="case-popup__content op-flex-xy-center op-flex-between op-flex-wrap">
            <view class="case-popup__not-data op-text-center op-flex-1" v-if="notCaseData">暂无可查看案例</view>
            <view
              class="case-popup__item"
              v-for="(caseItem, caseIndex) in swiperCaseList"
              :key="caseIndex"
              @click="clickCaseSwiper(caseItem)"
            >
              <view class="case-popup__item-image op-flex-xy-center op-p-t-lg" style="border-radius: 8rpx">
                <sl-image-custom
                  :lazyLoad="true"
                  :src="handlePath(caseItem.coverImg, 720)"
                  width="300rpx"
                  height="300rpx"
                  mode="aspectFit"
                  radius="8rpx"
                ></sl-image-custom>
              </view>
              <view class="case-popup__item-title op-nowrap">{{ caseItem.title }}</view>
            </view>

            <!-- 用来占位的 -->
            <view class="case-popup__item flex-item-hide" v-for="otherItem in 2 - (swiperCaseList.length % 2 || 2)" :key="otherItem"></view>
          </view>
        </scroll-view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { handlePath, btnCollector } from '@/utils/tools'
export default {
  name: 'PackageDetailCasePopup',
  props: {},
  data() {
    return {
      // 控制弹窗展示隐藏
      showPopup: false,
      // 是否无案例数据
      notCaseData: false,
      caseList: []
    }
  },
  computed: {
    swiperCaseList() {
      return this.caseList.slice(0, 5)
    }
  },
  watch: {
    // 控制页面滚动效果 比用class效果更好 不会导致top置顶问题
    showPopup: {
      deep: true,
      immediate: true,
      handler(value) {
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
      }
    }
  },
  methods: {
    // 处理路径
    handlePath(url, process) {
      return handlePath(url, process, true)
    },
    close() {
      this.caseList = []
      this.notCaseData = false
      this.showPopup = false
      this.$emit('close')
    },
    show(detailData) {
      this.caseList = []
      this.notCaseData = false
      this.getDataList(detailData)
    },
    // 获取案例数据
    async getDataList(detailData) {
      const code = detailData?.businessInfo?.businessCode
      if (!code) {
        this.notCaseData = true
        return
      }

      const params = {
        caseType: 'DESIGN_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [
          { typeCode: 'cailiao', code: code },
          { typeCode: 'brand', code: 'brand_oppein' },
          { typeCode: 'category', code: 'category_chugui' }
        ],
        orderBy: '',
        scope: 'floor',
        desc: true,
        orgNo: '',
        pageNo: 1,
        pageSize: 6
      }
      const { status, data } = await this.$http('case/getCaseListV2', params)
      const records = data?.records || []
      if (!status || !records.length) {
        this.notCaseData = true
        // this.$Toast('案例查询异常')
        return
      }
      this.caseList = records
      if (this.caseList.length === 1) {
        this.clickCaseSwiper(this.caseList[0])
        return
      }
      this.showPopup = true
    },

    // 点击案例轮播
    clickCaseSwiper(data) {
      const caseData = data
      btnCollector('sale-tool-cupboard-package-case-popup-click')
      if (!caseData) {
        return
      }
      let routeName = ''
      const params = {
        businessType: caseData.businessType || caseData.type,
        biType: caseData.biType || 'cupboard-package-case',
        marketClassify: ''
      }
      switch (params.businessType) {
        case 'DESIGN_CASE':
        case 'TEMPLATE_CASE':
        case 'LOCAL_CASE':
        case 'KN_CASE':
          routeName = 'case-info'
          params.caseId = caseData.id
          break
        default:
      }
      this.$jumpTo({
        name: routeName,
        params: params
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.package-detail__case-popup {
  .popup-close-box {
    width: 100%;
    padding: 0 20rpx;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: 100rpx;
    .popup-close {
      display: inline-block;
      padding: 10rpx;
      border-radius: 50rpx;
      background: rgba(0, 0, 0, 0.8);
    }
  }

  .case-popup__content {
    width: 100vw;
    background-color: #fff;
    padding-bottom: 24rpx;
  }
  .case-popup__not-data {
    font-size: 28rpx;
    font-weight: 400;
    color: #333;
    height: 100%;
    padding-top: 48rpx;
  }
  .case-popup__item {
    width: 50%;
  }
  .case-popup__item-title {
    font-size: 24rpx;
    font-weight: 400;
    color: #333;
    text-align: center;
    padding: 0 12rpx;
    margin-top: 12rpx;
  }
}
</style>
