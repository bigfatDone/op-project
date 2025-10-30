<template>
  <view class="safe-padding-bottom">
    <div class="content">
      <div class="form">
        <div class="form-item u-border-bottom">
          <div class="form-label">话术主题：</div>
          <div class="detail-content">
            <u--textarea
              v-model="detail.topic"
              placeholder="请输入话术主题"
              autoHeight
              count
              maxlength="30"
              border="none"
              @input="topicChange"
            ></u--textarea>
          </div>
        </div>
        <div class="form-item u-border-bottom">
          <div class="form-label">话术内容：</div>
          <div class="detail-content">
            <u--textarea
              v-model="detail.content"
              placeholder="请输入话术内容"
              autoHeight
              count
              maxlength="1000"
              border="none"
              @input="contentChange"
            ></u--textarea>
          </div>
        </div>
        <div class="form-item u-border-bottom">
          <div class="form-label">附件：</div>
          <sl-upload
            sysPlatform="hybridApp"
            businessType="salesWording"
            v-model="detail.attachments"
            :upLoadType="['image', 'video']"
          ></sl-upload>
        </div>
        <div class="form-item u-border-bottom">
          <div class="form-label op-flex op-flex-between">
            <div class="op-nowrap">小程序：</div>
            <div>
              <u-button
                size="mini"
                type="primary"
                @click="
                  goToPage('choose-miniprogram', {
                    callback: 'selectMiniprogramCallback'
                  })
                "
              >
                选择小程序
              </u-button>
            </div>
          </div>
          <div class="attachments" v-for="(item, index) in detail.miniProgramList" :key="item.id">
            <div class="file-icon">
              <sl-image width="160rpx" height="160rpx" :src="item.imgUrl" :isPreview="true"></sl-image>
            </div>
            <div class="file-info">
              <div class="form-desc">{{ item.title }}</div>
              <!-- <div class="form-desc">{{ item.appid }}</div> -->
              <div class="form-desc">{{ item.page }}</div>
            </div>
            <div>
              <u-button size="mini" type="primary" @click="deleteMiniProgram(index)">移除</u-button>
            </div>
          </div>
        </div>
        <div class="form-item u-border-bottom" v-if="!isTemporary">
          <div class="form-label">话术场景标签：</div>

          <div class="op-flex op-flex-wrap">
            <div class="op-p-sm op-font-sm" v-for="item in labelList" :key="item.value" @click="toggleLabel(item.value)">
              <div class="tag op-p-base" :class="[detail.labelList.includes(item.value) && 'active']">{{ item.label }}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="form op-m-t-20">
        <div class="form-item u-border-bottom">
          <div class="op-flex op-flex-between">
            <div class="form-label">共享到本商场</div>
            <div>
              <u-switch v-model="detail.shareOwnMarket" @change="switchChange"></u-switch>
            </div>
          </div>
        </div>
      </div>
      <div class="tips" v-if="isTemporary">注：临时编辑属于一次性操作，并不会更新原话术内容，请知悉</div>
    </div>

    <div class="fix-panel safe-padding-bottom">
      <div class="op-p-lg">
        <u-button v-if="isTemporary" type="primary" @click="handleSelect">选择</u-button>
        <u-button v-else type="primary" @click="handleSubmit">保存</u-button>
      </div>
    </div>
  </view>
</template>
<script>
import { Toast } from '@/utils/dialog'

export default {
  data() {
    return {
      pageInfo: { title: '' },
      isIndex: '',
      isLoadEnd: 0,
      isTemporary: false, // 临时编辑 用于选择话术临时编辑
      belongType: {
        oppein: '集团话术',
        market: '商场话术',
        self: '个人话术'
      },
      detail: {
        id: '',
        topic: '',
        content: '',
        attachments: [],
        miniProgramList: [],
        labelList: [],
        belongMarketClassifyList: [],
        belongType: 'self',
        shareOwnMarket: false
      },
      labelList: [], // 获取话术场景标签
      callback: 'callback', // 回调页面方法
      backToUrl: '' // 回调页面
    }
  },
  methods: {
    topicChange(val) {
      this.detail.topic = val.substr(0, 30)
    },
    contentChange(val) {
      this.detail.content = val.substr(0, 1000)
    },
    switchChange(val) {
      // console.log('val:', val, this.detail.shareOwnMarket)
    },
    goToPage(name, params = {}) {
      this.$jumpTo({ name, params })
    },
    toggleLabel(value) {
      const index = this.detail.labelList.indexOf(value)
      if (index > -1) {
        this.detail.labelList.splice(index, 1)
      } else {
        this.detail.labelList.push(value)
      }
    },
    // 选择图片
    onUploaded(fileList = [], key, item) {
      item[key] = fileList.map((x) => ({ ...x, path: x.url }))
    },
    selectMiniprogramCallback(data) {
      this.detail.miniProgramList = data
    },
    deleteMiniProgram(index) {
      this.detail.miniProgramList.splice(index, 1)
    },
    handleSelect() {
      const params = Object.assign({}, this.detail)
      if (!params.content) {
        return Toast('请填写话术内容')
      } else if (params.content.length < 5 || params.content.length > 1000) {
        return Toast('请将话术内容控制在5字以上1000字以下')
      }
      uni.$emit(this.callback, params)

      if (this.backToUrl) {
        this.$nextTick(function () {
          this.$wxapp.backTo(this.backToUrl)
        })
      } else {
        this.$nextTick(function () {
          this.$back()
        })
      }
    },
    async handleSubmit() {
      const params = Object.assign({}, this.detail, {
        pageType: 'sales'
      })
      if (!params.content) {
        return Toast('请填写话术内容')
      } else if (params.content.length < 5 || params.content.length > 1000) {
        return Toast('请将话术内容控制在5字以上1000字以下')
      } else if (!params.labelList.length) {
        return Toast('请至少选择一个话术标签')
      } else if (this.loading === 'loading') {
        return false
      }
      const attachments = []
      for (let i = 0; i < params.attachments.length; i++) {
        const file = params.attachments[i]
        if (!file.id || params.id !== '') {
          // 修改或新上传时 不需要修改key
          attachments.push(file)
        } else {
          // 从集团或者商场复制话术，需要获取新的key，不可以与原来的重复
          // const data = await copyOssBucketFile({
          //   fromUrl: file.ossKey,
          //   toPath: 'hybridApp/salesWording/'
          // })
          // attachments.push({
          //   name: file.name || data.split('/').pop(),
          //   ossKey: data,
          //   path: data,
          //   size: file.size,
          //   suffix: file.suffix,
          //   type: file.suffix
          // })
          attachments.push(file)
        }
      }
      params.attachments = attachments
      this.loading = 'loading'
      const { status, data } = await this.$http('material/saveSalesLanguage', params)

      if (!status) {
        return false
      }
      this.loading = 'success'
      // 将保存后返回的主键返回出编辑页，让编辑页显示当前信息
      uni.$emit(this.callback, data.id)
      this.$nextTick(function () {
        this.$back()
      })
    },
    async getInfo(id) {
      const { status, data } = await this.$http('material/selectSalesLanguageInfo', { id })
      if (!status) {
        return false
      }
      const rs = {}
      for (const key in this.detail) {
        rs[key] = data[key]
      }
      Object.assign(this.detail, rs)
      if (this.detail.belongType !== 'self') {
        this.detail.id = ''
        this.detail.belongType = 'self'
      }
    },
    async initStart() {
      if (this.isLoadEnd) {
        return false
      }
      this.labelList = await this.$store.dispatch('getDictSimple', {
        type: 'ROOT_MTDS_sales_language_label',
        restart: true
      })
      this.isLoadEnd = 1
    }
  },
  onLoad({ id, callback, backToUrl, isTemporary }) {
    if (id) {
      this.getInfo(id)
    }
    if (callback) {
      this.callback = callback
    }
    if (backToUrl) {
      this.backToUrl = backToUrl
    }
    if (isTemporary) {
      this.isTemporary = true
    }
    uni.$on('selectMiniprogramCallback', this.selectMiniprogramCallback)
    this.initStart()
  },
  onUnload() {
    uni.$off('selectMiniprogramCallback', this.selectMiniprogramCallback)
  }
}
</script>
<style lang="scss" scoped>
.content {
  padding-bottom: 180rpx;
}
.tips {
  color: red;
  font-size: $uni-font-size-sm;
  line-height: 3em;
  padding: $uni-spacing-row-lg;
}
.form {
  background-color: #fff;
  // .u-border-bottom {
  //   position: relative;
  //   &:not(:last-child)::after {
  //     content: '';
  //     display: block;
  //     position: absolute;
  //     left: $uni-spacing-row-lg;
  //     right: 0;
  //     bottom: 0;
  //     border-bottom: 1rpx solid #ddd;
  //   }
  // }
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
    width: 100%;
    font-size: $uni-font-size-base;
    color: $uni-text-color;
  }
  .tag {
    color: #666;
    background-color: #ddd;
    border-radius: 3px;
    &.active {
      color: #ffffff;
      background-color: #3c9cff;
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
}
.flex1 {
  flex: 1;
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
  .icon-shoucang {
    font-size: 20rpx;
  }
  .icon-eye-open {
    font-size: 32rpx;
  }
  .count {
    font-size: $uni-font-size-sm;
    color: $uni-text-color-grey;
    width: 120rpx;
  }
}
.fix-panel {
  z-index: 99;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
}
</style>
