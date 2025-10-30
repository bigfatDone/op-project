<template>
  <!-- 互动雷达-客户收藏 -->
  <div class="op-height-100">
    <sl-search @onSearch="handleSearch" placeholder="请输入小区或楼盘名"></sl-search>
    <sl-scroll-list ref="scrollList" :list="dataList" :total="total" :loading="loading" @reachBottom="reachBottom" :maxCount="100">
      <template slot="content" v-if="dataList.length">
        <div class="design-panel op-bg-fff op-p-y-lg op-m-b-lg" v-for="item in dataList" :key="item.id">
          <div class="info-panel op-flex op-flex-between op-flex-y-center op-m-b-lg" @click="gotoDetail(item)">
            <div class="op-flex-1 op-m-r-lg">
              <div class="header-line op-flex op-flex-y-center">
                <image class="loupanImg op-m-r-sm" :src="iconLouPan" mode="scaleToFill"></image>
                <div class="title op-flex-1 op-nowrap-2">{{ item.floorName }}</div>
              </div>
              <div class="desc2 op-m-t-sm" v-if="item.cityAddress">
                <text class="iconfont icon-dingwei op-font-24 op-m-r-sm" style="color: #9e9e9e"></text>
                {{ item.cityAddress }}
              </div>
            </div>
            <div class="op-flex-xy-center">
              <div class="desc">
                共
                <text class="op-color-main op-font-28">{{ item.caseNum }}</text>
                个案例
              </div>
              <div class="circle-icon op-flex-xy-center op-m-l-sm">
                <u-icon name="arrow-rightward" color="#fff" size="20rpx"></u-icon>
              </div>
            </div>
          </div>
          <u-swiper
            height="330rpx"
            :list="item.list"
            keyName="image"
            previousMargin="94rpx"
            nextMargin="94rpx"
            showTitle
            :autoplay="false"
            radius="16rpx"
            bgColor="#ffffff"
            @click="(i) => swiperItemClick(item, i)"
          ></u-swiper>
        </div>
        <view class="add-local-case-panel">
          <div class="add-local-case-btn" @click="addLocalCase">上传小区/楼盘案例</div>
        </view>
      </template>
      <template slot="empty">
        <div class="empty-text op-p-lg op-font-28 op-color-333">
          <div>温馨提示：</div>
          <div v-if="!params.floorName">当前商场未维护小区/楼盘，可联系管理员或自行上传本地案例，丰富小区/楼盘案例库</div>
          <div v-else>当前商场找不到符合的小区/楼盘，可联系管理员或自行上传本地案例，丰富小区/楼盘案例库</div>
        </div>
        <div class="op-p-lg">
          <u-button type="primary" shape="circle" @click="addLocalCase">上传小区/楼盘案例</u-button>
        </div>
      </template>
    </sl-scroll-list>
  </div>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { handleCopy } from '@/utils/uniapi'
import { formatDate, handlePath, btnCollector } from '@/utils/tools'
import { Alert } from '@/utils/dialog'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
export default {
  data() {
    return {
      isLoadEnd: false,
      defaultPicture: DEFAULT_NO_DATA_IMAGE,
      iconLouPan: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/iconLouPan.png`,
      params: {
        floorName: '',
        // cityCode: '',
        pageSize: 3,
        pageNo: 1
      },
      dataList: [],
      // 控制是否允许上传案例
      uploadPermission: false,
      total: 0,
      loading: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission'])
  },

  methods: {
    ...mapActions(['checkUserMenuToPost']),
    handleCopy,
    formatDate,
    handlePath,
    addLocalCase() {
      btnCollector(`sale-tool-local-case-create-click`)
      if (!this.uploadPermission) {
        Alert('温馨提示：您暂时没有上传案例权限，如需上传，请联系系统管理员分配权限后上传')
        return
      }
      this.$jumpTo({
        name: 'local-case-edit'
      })
    },
    // 获取上传案例的权限
    async getUploadPermission() {
      const permission = '/local-cases/page/upload'
      await this.checkUserMenuToPost({
        permission: [permission]
      })
      this.uploadPermission = this.userMenuPermission[permission]
    },
    // 输入框搜索 change
    handleSearch(val) {
      this.params.floorName = val || ''
      this.loadStatus = 'loadmore'
      this.dataList = []
      this.getDataList()
    },
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('case/getFloorPage', {
          ...this.params,
          orgNo: this.userInfo.orgNo
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        if (!data.records.length) {
          this.dataList = []
        } else {
          const handleRecords = (list = []) =>
            list.map((x) => ({
              ...x,
              list: x.localFloorCasePage
                ? x.localFloorCasePage.records.map((y) => ({ ...y, image: handlePath(y.coverImg), coverImg: handlePath(y.coverImg) }))
                : []
            }))
          this.dataList = pageNo === 1 ? handleRecords(data.records) : this.dataList.concat(handleRecords(data.records))
          console.log('this.dataList', this.dataList)
        }
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    swiperItemClick(floor, caseIndex) {
      const id = floor.list[caseIndex].id
      this.$jumpTo({
        name: 'case-info',
        params: {
          caseId: id,
          businessType: 'LOCAL_CASE'
        }
      })
    },
    reachBottom() {
      console.log('reachBottom')
      this.getDataList(this.params.pageNo + 1)
    },
    gotoDetail(item) {
      this.$jumpTo({
        name: 'find-floor-case-list',
        params: {
          floorId: item.id,
          floorName: item.floorName,
          cityCode: item.cityCode
        }
      })
    },
    init(query) {
      if (query?.region) {
        this.params.region = query?.region
      }
      this.getUploadPermission()
      this.getDataList()
      this.$nextTick(function () {
        this.$refs.scrollList.initScroll()
      })
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.getDataList()
    uni.stopPullDownRefresh()
  },
  onReady() {
    this.getUploadPermission()
    this.getDataList()
    this.$nextTick(function () {
      this.$refs.scrollList.initScroll()
    })
  },

  onLoad() {
    this.getUploadPermission()
    this.getDataList()
    this.$nextTick(function () {
      this.$refs.scrollList.initScroll()
    })
  }
}
</script>
<style lang="scss">
/deep/ .u-swiper__wrapper__item__wrapper__title.data-v-322c7e28 {
  white-space: nowrap !important;
}
/deep/ .u-line-1 {
  display: block !important;
}
</style>
<style lang="scss" scoped>
.design-panel {
  border-radius: 16rpx;
  .info-panel {
    padding: 0 94rpx;
  }
  .picture {
    width: 240rpx;
    height: 180rpx;
    background: #cccccc;
    border-radius: 8rpx;
    position: relative;
  }
  .picture-desc {
    position: absolute;
    left: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.4);
    width: 125rpx;
    height: 38rpx;
    border-radius: 0rpx 8rpx 0rpx 8rpx;
    text-align: center;
    font-size: 22rpx;
    font-weight: 400;
    color: #ffffff;
    line-height: 38rpx;
  }
  .loupanImg {
    width: 36rpx;
    height: 32rpx;
  }
  .title {
    word-break: break-all;
    font-size: 32rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 600;
    color: #333333;
    line-height: 45rpx;
  }
  .desc {
    font-size: 22rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    line-height: 30rpx;
  }
  .desc2 {
    font-size: 22rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    line-height: 30rpx;
  }
  .circle-icon {
    background-color: $u-type-primary;
    width: 30rpx;
    height: 30rpx;
    border-radius: 50%;
  }
}
.empty-text {
  line-height: 2em;
  text-indent: 2em;
}
.add-local-case-panel {
  position: fixed;
  bottom: 100rpx;
  left: 50%;
  transform: translateX(-50%);
  z-index: 99;
}

.add-local-case-btn {
  text-align: center;
  background: rgba($color: $u-type-primary, $alpha: 0.8);
  color: #fff;
  font-size: 24rpx;
  line-height: 3em;
  padding: 0 80rpx;
  border-radius: 100rpx;
  margin: 0 auto;
}
</style>
