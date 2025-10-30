<template>
  <view class="safe-padding-bottom">
    <sl-scroll-view :bottom="75">
      <view class="op-bg-fff" v-if="dataList.length" slot="content">
        <u-checkbox-group placement="column" v-model="checkedData" @change="checkboxChange">
          <view
            v-for="(item, index) in dataList"
            :key="index"
            class="op-flex op-flex-center list-item attachments"
            @click="
              item.checked = !item.checked
              toggleItem(item)
            "
          >
            <div class="checkbox-panel">
              <u-checkbox :name="item.appid" v-model="item.checked" @click.native.stop="toggleItem(item)">&nbsp;</u-checkbox>
            </div>
            <sl-image width="160rpx" height="160rpx" :src="item.imgUrl"></sl-image>
            <div class="file-info">
              <div class="form-desc">{{ item.title }}</div>
              <!-- <div class="form-desc">{{ item.appid }}</div> -->
              <!-- <div class="form-desc">{{ item.page }}</div> -->
            </div>
          </view>
        </u-checkbox-group>
      </view>
    </sl-scroll-view>
    <div class="fix-panel uni-app--maxwidth safe-padding-bottom">
      <div class="op-p-lg">
        <u-button type="primary" @click="handleSubmit">确定选择({{ checkedData.length }})</u-button>
      </div>
    </div>
  </view>
</template>
<script>
import env from '@/utils/env'
import { Toast } from '@/utils/dialog'
export default {
  data() {
    return {
      pageInfo: { title: '' },
      title: '',
      keyword: '',
      dataList: [],
      checkedData: [],
      callback: 'selectMiniprogramCallback'
    }
  },
  methods: {
    toggleItem(data) {
      const index = this.checkedData.findIndex((appid) => data.appid === appid)
      if (index === -1) {
        this.checkedData.push(data.appid)
      } else {
        this.checkedData.splice(index, 1)
      }
    },
    async getList() {
      if (this.loading === 'loading') {
        return false
      }
      this.dataList = []
      this.loading = 'loading'
      const { status, data } = await this.$http('material/listCorpRelaMiniApp', {
        corpId: env.authSubject.appid
      })
      if (!status) {
        this.loading = 'error'
        return false
      }
      const list = data.map((x) => ({
        ...x,
        checked: this.checkedData.includes(x.appid),
        imgUrl: x.imgUrl || `/hybridApp/common/miniprogram/${x.appid}.png`
      }))
      this.dataList = list
      this.loading = 'success'
    },
    handleSubmit() {
      if (!this.checkedData.length) {
        return Toast('请选择小程序')
      }
      const checkedData = this.dataList
        .filter((x) => this.checkedData.includes(x.appid))
        .map((x) => ({
          ...x,
          corpId: env.authSubject.appid
        }))
      uni.$emit(this.callback, checkedData)
      this.$back()
    }
  },
  onLoad({ callback }) {
    if (callback) {
      this.callback = callback
    }
    this.getList()
  }
}
</script>

<style lang="scss" scoped>
.list-item {
  background-color: #fff;
  display: flex;
  align-items: center;
  margin: 16rpx;
  padding: 16rpx;
  position: relative;
  .content {
    flex: 1;
  }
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
.fix-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
}
</style>
