<template>
  <view class="safe-padding-bottom">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <div class="content">
      <div class="info-panel op-flex-between">
        <div>
          <u-tag :text="belongType[detail.belongType]" size="mini" bgColor="#ddd" borderColor="#ddd" color="#333" />
        </div>
        <view class="op-flex op-flex-between">
          <view>
            <sl-icon
              :label="`${detail.viewCount || 0}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#999"
              space="10rpx"
              name="icon-liulan"
              color="#999"
              size="26rpx"
            ></sl-icon>
          </view>
          <view class="op-m-l-lg">
            <sl-icon
              :label="`${detail.collectionCount || 0}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#999"
              space="10rpx"
              name="icon-shoucang"
              color="#999"
              size="26rpx"
            ></sl-icon>
          </view>
        </view>
      </div>
      <div class="form">
        <div class="form-item u-border-bottom">
          <div class="op-flex">
            <div class="form-label op-flex-1">话术主题：</div>
          </div>
          <div class="detail-content">
            {{ detail.topic || '' }}
          </div>
        </div>
        <div class="form-item u-border-bottom">
          <div class="op-flex">
            <div class="form-label op-flex-1">话术内容：</div>
            <div>
              <u-button type="primary" size="mini" class="copy-btn" @click="handleCopy(detail.content)">复制内容</u-button>
            </div>
          </div>
          <div class="detail-content" v-html="replaceContent(detail.content)"></div>
        </div>
        <div class="form-item u-border-bottom">
          <div class="form-label">附件：</div>
          <sl-upload v-model="detail.attachments" listType="text" :disabled="true"></sl-upload>
        </div>
        <div class="form-item u-border-bottom">
          <div class="form-label">小程序：</div>
          <div class="attachments" v-for="item in detail.miniProgramList" :key="item.appid" @click="miniProgramListClick(item)">
            <div class="file-icon">
              <sl-image width="160rpx" height="160rpx" :src="item.imgUrl" :isPreview="true"></sl-image>
            </div>
            <div class="file-info">
              <div class="form-desc">{{ item.title }}</div>
              <!-- <div class="form-desc">{{ item.appid }}</div> -->
              <div class="form-desc">{{ item.page }}</div>
            </div>
          </div>
        </div>
        <div class="form-item u-border-bottom">
          <div class="form-label">话术场景标签：</div>
          <div class="op-clear">
            <div class="op-left op-m-r-sm op-m-b-sm" v-for="item in detail.labelNameList" :key="item">
              <u-tag :text="item" size="mini" bgColor="#ddd" borderColor="#ddd" color="#666" />
            </div>
          </div>
        </div>
      </div>
      <div class="form op-m-t-20">
        <div class="form-item u-border-bottom">
          <div class="op-flex op-flex-between">
            <div class="form-label">共享到本商场</div>
            <div>
              <u-switch v-model="detail.shareOwnMarket" disabled></u-switch>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="bottom-btn-panel op-text-center safe-padding-bottom" v-if="!hideBtn">
      <!-- <div class="item" @click="shareConfirm(detail)">
        <span>转发</span>
      </div> -->
      <div class="item" @click="toggleParam('collection')">
        <span>{{ detail.isCollection ? '已收藏' : '收藏' }}</span>
      </div>
      <div class="item" @click="toggleParam('top')">
        <span>{{ detail.isTop ? '已置顶' : '置顶' }}</span>
      </div>
      <div class="item" @click="goToPage('wording-edit', { id: detail.id, callback: 'saveAsRefresh' })">
        <span>{{ detail.belongType !== 'self' ? '另存为' : '编辑' }}</span>
      </div>
    </div>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handleCopy } from '@/utils/uniapi'

export default {
  data() {
    return {
      pageInfo: { title: '' },
      isIndex: '',
      isLoadEnd: 0,
      hideBtn: false,
      belongType: {
        oppein: '集团话术',
        market: '商场话术',
        self: '个人话术'
      },
      detail: {
        attachments: [],
        belongMarketClassifyList: [],
        belongMarketClassifyNameList: [],
        belongType: '',
        collectionCount: 0,
        content: '',
        createDt: 0,
        creator: '',
        creatorBelongMarketClassifyNameList: [],
        creatorId: '',
        id: '',
        isCollection: true,
        isTop: false,
        labelList: [],
        labelNameList: [],
        lastUpdateDt: 0,
        lastUpdator: '',
        lastUpdatorId: '',
        orgId: '',
        repostCount: 0,
        viewCount: 0,
        shareOwnMarket: null
      }
      // ossPath: this.$conf.project.img
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    userId() {
      return this?.userInfo?.id
    }
  },
  methods: {
    handleCopy,
    goToPage(name, params = {}) {
      this.$jumpTo({ name, params })
    },
    urlFilter(url) {
      return url ? (url.substr(0, 4).toLowerCase() === 'http' ? url : `${this.ossPath}/${url}`) : ''
    },
    async getInfo(id) {
      const { status, data } = await this.$http('material/selectSalesLanguageInfo', { id })
      // return status ? data : null
      if (!status) {
        return false
      }
      Object.assign(this.detail, data)
      uni.$emit('RefreshList')
    },
    async takeViewAction(id) {
      const { status } = await this.$http('material/salesLanguageCountAction', { id, actionType: 'VIEW_COUNT' })
      if (!status) {
        return false
      }
    },
    async toggleParam(operateType) {
      const item = this.detail
      const params = {
        salesLanguageId: item.id,
        userId: this.userId,
        operateType,
        isCollection: item.isCollection ? 1 : 0,
        isTop: item.isTop ? 1 : 0
      }
      switch (operateType) {
        case 'collection':
          params.isCollection = !item.isCollection ? 1 : 0
          break
        case 'top':
          params.isTop = !item.isTop ? 1 : 0
          break
        default:
      }
      // uni.showLoading()
      const { status } = await this.$http('material/updateSalesLanguageView', params)
      if (status) {
        // this.$Toast(`修改成功`)
        this.getInfo(item.id)
        operateType === 'collection' && uni.$emit('CollectDataChange')
      } else {
        this.$Toast(`修改失败`)
      }
      // uni.hideLoading()
    },
    miniProgramListClick(item) {
      wx.navigateToMiniProgram({
        appId: item.appid,
        path: item.path,
        extraData: {},
        // envVersion: env.envVersion, // develop:开发版/trial:体验版/release:正式版
        // shortLink: '', // 小程序链接，当传递该参数后，可以不传 appId 和 path。链接可以通过【小程序菜单】->【复制链接】获取。仅 verify=binding 支持
        success: () => {
          console.log('wx.openEmbeddedMiniProgram success')
        },
        fail: (err) => {
          console.log('wx.openEmbeddedMiniProgram fail', err)
        },
        complete: () => {
          console.log('wx.openEmbeddedMiniProgram complete')
        }
      })
    },
    saveAsRefresh(id) {
      this.getInfo(id)
      this.takeViewAction(id)
      uni.$emit(this.callback)
    },
    async initStart() {
      if (this.isLoadEnd) {
        return false
      }
      // await this.getInfo(this.$wxapp.getQuery(this, 'id'))
      this.isLoadEnd = 1
    },
    replaceContent(str) {
      return str.replace(/(\r\n)|(\n)/g, '<br>')
    }
  },
  onLoad({ id, callback, hideBtn = false }) {
    if (id) {
      this.getInfo(id)
      this.takeViewAction(id)
    }
    this.hideBtn = hideBtn
    if (callback) {
      this.callback = callback
    }
    uni.$on('saveAsRefresh', this.saveAsRefresh)
  },
  onUnload() {
    uni.$off('saveAsRefresh', this.saveAsRefresh)
  }
}
</script>
<style lang="scss" scoped>
.content {
  padding-bottom: 180rpx;
}
.form {
  background-color: #fff;
  .form-item {
    padding: $uni-spacing-row-lg;
  }
  .form-label {
    font-size: $uni-font-size-sm;
    line-height: 2em;
    color: $uni-text-color-grey;
    margin-bottom: $uni-spacing-row-base;
  }
  .detail-content {
    font-size: $uni-font-size-base;
    color: $uni-text-color;
  }
  .attachments {
    display: flex;
    align-items: center;
    .file-icon {
      width: 160rpx;
      height: 160rpx;
      display: flex;
      justify-content: center;
      align-items: center;
      .iconfont {
        font-size: 120rpx;
      }
    }
    .file-info {
      flex: 1;
      margin-left: $uni-spacing-row-base;
      font-size: $uni-font-size-sm;
      line-height: 2em;
      color: $uni-text-color-grey;
    }
    & + .attachments {
      margin-top: $uni-spacing-row-base;
    }
  }
}
.info-panel {
  display: flex;
  align-items: center;
  padding: $uni-spacing-row-lg;
  margin-bottom: $uni-spacing-col-sm;
  font-size: $uni-font-size-sm;

  .iconfont {
    margin-right: $uni-spacing-row-sm;
  }
}
.bottom-btn-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 80rpx;
  display: flex;
  background-color: #fff;
  .item {
    flex: 1;
    line-height: 80rpx;
    font-size: $uni-font-size-base;
    color: $uni-color-primary;
    span:active {
      opacity: 0.3;
    }
  }
}
</style>
