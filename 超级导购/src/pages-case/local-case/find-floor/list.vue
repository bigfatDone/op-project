<template>
  <div class="op-height-100">
    <sl-scroll-list ref="scrollList" :list="dataList" :total="total" :loading="loading" @reachBottom="reachBottom" :maxCount="100">
      <template slot="content" v-if="dataList.length">
        <div class="design-panel op-bg-fff op-m-x-lg op-m-y-lg" v-for="item in dataList" :key="item.id" @click="gotoDetail(item)">
          <div class="picture">
            <!-- <image class="picture" :src="handlePath(item.coverImg) || defaultPicture" mode="aspectFit"></image> -->
            <sl-image-custom width="100%" :src="handlePath(item.coverImg)" mode="widthFix" radius="8rpx"></sl-image-custom>
            <view class="panorama" v-if="item.panorama || item.hasPanorama">
              <sl-icon name="a-720quanjing" color="#fff" size="12"></sl-icon>
            </view>
            <view class="eye">
              <sl-icon
                :label="handleCount(item.viewNum)"
                labelPos="right"
                labelSize="20rpx"
                labelColor="#fff"
                name="liulan1"
                color="#fff"
                size="9"
              ></sl-icon>
            </view>
          </div>
          <div class="op-flex op-flex-y-center op-p-lg">
            <div class="info-panel op-flex-1 op-flex-y op-flex-around">
              <div class="title op-nowrap-2">{{ item.title }}</div>
              <view class="op-flex op-m-t-base" v-if="item.tags && item.tags.length">
                <view
                  v-for="(tag, index) in item.tags"
                  :key="index"
                  class="tag op-m-r-sm"
                  :class="tag.typeCode"
                  @longpress="$copyText(tag.name, '标签')"
                >
                  {{ tag.name }}
                </view>
              </view>
            </div>
            <div class="op-flex">
              <div @click.stop="shouchangClick(item)">
                <sl-icon
                  size="18"
                  label="收藏"
                  labelSize="24rpx"
                  labelPos="bottom"
                  labelColor="#333"
                  :name="item.hasCollected ? 'yishoucang' : 'shoucang1'"
                  color="#333"
                ></sl-icon>
              </div>
              <div class="op-m-l-lg" @click.stop="fenxiangClick(item)">
                <sl-icon
                  size="18"
                  label="分享"
                  labelSize="24rpx"
                  labelPos="bottom"
                  labelColor="#333"
                  name="fenxiang"
                  color="#333"
                ></sl-icon>
              </div>
            </div>
          </div>
        </div>
      </template>
    </sl-scroll-list>
    <view class="add-local-case-panel">
      <div class="add-local-case-btn" @click="addLocalCase">上传小区/楼盘案例</div>
    </view>

    <SharePopup ref="SharePopup" detailType="case" :shareData="shareData" @confirm="onShareConfirm"></SharePopup>
  </div>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { handlePath, btnCollector, handleCount } from '@/utils/tools'
import { Alert } from '@/utils/dialog'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import SharePopup from '@/root-components/share-popup'
export default {
  components: { SharePopup },
  data() {
    return {
      isLoadEnd: false,
      defaultPicture: DEFAULT_NO_DATA_IMAGE,
      params: {
        caseType: 'LOCAL_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: 'createTime',
        scope: 'org',
        desc: true,
        // shareToOrg: true,
        pageNo: 1,
        pageSize: 20
      },
      dataList: [],

      // 控制是否允许上传案例
      uploadPermission: false,
      total: 0,
      loading: '',
      shareSelected: null
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    shareData() {
      const obj = this.shareSelected
      if (!obj) {
        return null
      }
      return {
        shareType: 'case',
        businessType: obj.businessType || obj.type,
        caseId: obj.id,
        title: obj.title,
        image: handlePath(obj.coverImg)
      }
    }
  },
  methods: {
    ...mapActions(['checkUserMenuToPost']),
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
    handlePath,
    handleCount,
    // 输入框搜索 change
    // handleSearch(val) {
    //   this.params.floorName = val || ''
    //   this.loadStatus = 'loadmore'
    //   this.dataList = []
    //   this.getDataList()
    // },
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.params.pageNo = pageNo
      if (this.params.caseType === 'LOCAL_CASE' && ['org', 'shop', 'group_all'].includes(this.params.scope)) {
        // 商场或门店案例列表只显示上架案例
        this.params.upShelf = 'ONLINE'
      }
      this.loading = 'loading'
      try {
        const { status, data, message } = await this.$http('case/getCaseListV2', {
          ...this.params
          /* orgNo: this.userInfo.orgNo */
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
          this.dataList = pageNo === 1 ? data.records : this.dataList.concat(data.records)
        }
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    reachBottom() {
      console.log('reachBottom')
      this.getDataList(this.params.pageNo + 1)
    },
    gotoDetail(item) {
      this.$jumpTo({
        name: 'case-info',
        params: {
          caseId: item.id,
          businessType: item.businessType || item.type,
          biType: item.biType || ''
        }
      })
    },
    async shouchangClick(item) {
      // 找小区列表收藏
      btnCollector(`sale-tool-floor-list-collect`)
      if (!item.hasCollected) {
        const params = {
          categoryId: '',
          businessId: item.id,
          businessName: item.title,
          businessType: 'LOCAL_CASE',
          actionType: 'COLLECT'
        }
        try {
          await this.$http('case/behaviorCreate', params, { hasToast: false })
          item.hasCollected = !item.hasCollected
        } catch (error) {
          console.error('behaviorCreate', error)
        }
      } else {
        const params = {
          businessId: item.id,
          actionType: 'COLLECT'
        }
        try {
          await this.$http('case/behaviorCancel', params)
          item.hasCollected = !item.hasCollected
        } catch (error) {
          console.error('behaviorCancel', error)
        }
      }
    },
    fenxiangClick(item) {
      this.shareSelected = item
      this.$nextTick(function () {
        this.$refs.SharePopup.show()
      })
    },
    // 转发回调
    async onShareConfirm() {
      const item = this.shareSelected
      const params = {
        categoryId: '',
        businessId: item.id,
        businessName: item.title,
        businessType: 'LOCAL_CASE',
        actionType: 'SHARE'
      }
      try {
        await this.$http('case/behaviorCreate', params, { hasToast: false })
      } catch (error) {
        console.error('behaviorCreate', error)
      }
    },
    init(query) {
      this.params.floorId = query.floorId
      this.getUploadPermission()
      this.getDataList()
      this.$nextTick(function () {
        setTimeout(() => {
          this.$refs.scrollList.initScroll()
        }, 800)
      })
      uni.setNavigationBarTitle({
        title: query.floorName
      })
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.getDataList()
    uni.stopPullDownRefresh()
  },
  onLoad(query) {
    this.params.floorId = query.floorId
    if (this.userInfo.orgNo.toUpperCase() === 'OPPEIN.COM') {
      this.params.scope = 'group_all'
    }
    this.getUploadPermission()
    this.getDataList()

    this.$nextTick(function () {
      setTimeout(() => {
        this.$refs.scrollList.initScroll()
      }, 800)
    })
    uni.setNavigationBarTitle({
      title: query.floorName
    })
  }
}
</script>
<style lang="scss" scoped>
.design-panel {
  border-radius: 16rpx;
  .picture {
    width: 702rpx;
    position: relative;
  }
  .panorama {
    padding: 12rpx 18rpx 10rpx;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 20px;
    position: absolute;
    top: 16rpx;
    right: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .eye {
    padding: 10rpx 18rpx;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 20px;
    position: absolute;
    bottom: 16rpx;
    right: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .title {
    word-break: break-all;
    font-size: 32rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 45rpx;
  }
  .tag {
    line-height: 28rpx;
    border-radius: 6rpx;
    font-size: 20rpx;
    padding: 4rpx 12rpx;
    font-weight: 400;
    &.mianji {
      background: #eaeffb;
      color: #5375cd;
    }
    &.fengge {
      background: #f8f0f4;
      color: #b76c6d;
    }
  }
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
