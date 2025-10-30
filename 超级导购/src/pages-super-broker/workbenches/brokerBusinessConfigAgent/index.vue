<template>
  <view class="config-container">
    <!-- 分类选择 -->
    <BtnTabs v-model="currentChannelMode" :list="channelModeList" :disabled="loading" @change="handleChannelModeChange" />
    <view class="image-panel op-flex-xy-center">
      <view class="image-content-editBg op-flex-xy-center" v-if="!isPreview"></view>
      <view class="image-btn op-flex-xy-center" v-if="!isPreview">
        <u-button type="primary" text="点击更换图片" shape="circle" size="small" @click="uploadProfile(true)"></u-button>
      </view>
      <img mode="scaleToFill" :src="handlePath(imgSrc)" style="width: 100%; height: 400rpx" @click="previewImagesOpen(imgSrc)" />
    </view>
    <view class="image-tips">（当前海报图将会显示在合作中介人的中介小程序首页展示）</view>
    <!--  v-if="!(isPreview && !formData.title && !formData.content)" -->
    <view class="config-panel">
      <view v-if="!isPreview">
        <sl-cell :border="false">
          <u-input
            border="none"
            v-model="formData.title"
            placeholder="请输入标题"
            :custom-style="{
              background: '#F4F4F4',
              borderRadius: '8rpx',
              color: '#666666',
              fontSize: '28rpx',
              padding: '20rpx 24rpx'
            }"
          />
        </sl-cell>
        <sl-cell :border="false" padding="0rpx 24rpx">
          <u-textarea
            v-model="formData.remark"
            placeholder="请输入内容"
            height="88"
            border="surround"
            maxlength="500"
            style="background: #f4f4f4; border-radius: 8rpx"
          />
        </sl-cell>
      </view>
      <view v-else-if="formData.title || formData.remark" class="preview-content op-flex op-flex-column">
        <view class="config-title op-p-b-lg" v-if="formData.title">{{ formData.title }}</view>
        <view class="config-content" v-if="formData.remark">
          {{ formData.remark }}
        </view>
      </view>
    </view>
    <view class="invited-panel op-flex-1">
      <view class="invited-panel-editBg op-flex-xy-center">
        <view class="invited-panel-editBg-text op-flex-xy-center">不可编辑</view>
      </view>
      <view :style="{ filter: 'blur(5rpx)' }">
        <view class="invited-content">
          <view class="content-info op-flex op-flex-row">
            <view class="function-icon">
              <img :mode="widthFix" style="width: 100%; height: 100%" :src="handlePath('SPIAMP001/images/home/inviteImg.jpg')" />
            </view>
            <view class="op-flex-1">
              <view class="function-title">{{ userInfo.orgName }}商场邀请你成为商场合伙人</view>
              <view class="function-desc op-flex-row op-flex-between">
                <view>联系人：{{ userInfo.name || '-' }}</view>
                <view>联系电话：{{ userInfo.mobile || '-' }}</view>
              </view>
            </view>
          </view>
        </view>
        <view class="rule-panel">
          <view class="rule-head op-flex op-flex-row op-flex-y-center">
            <sl-icon name="icon-order" color="#333" size="26rpx" class="op-m-r-10"></sl-icon>
            <view>佣金规则明细如下：</view>
            <view class="op-flex-row op-p-l-lg">
              <text class="icon-isExpanded op-m-r-10">{{ isExpanded ? '收起' : '展开' }}</text>
              <u-icon :name="isExpanded ? 'arrow-up' : 'arrow-down'" size="24rpx" color="#4378FF"></u-icon>
            </view>
          </view>
          <u-line color="#EAEAEA" />
          <view class="rule-content op-p-t-lg" v-if="isExpanded">
            <view class="rule-content-info-content">
              <view class="rule-content-info-name op-m-b-base">当报备客户满足以下情况时：</view>
              <view class="rule-content-info-item">1、已进店，按一口价30元结算</view>
              <view class="rule-content-info-item">2、已签合同，按合同额3%结算</view>
            </view>
          </view>
        </view>
        <view class="cooperate-panel op-p-b-40">
          <sl-cell v-if="currentChannelMode !== 2" :border="true" title="合作单位" required></sl-cell>
          <sl-cell :border="true" title="姓名" required></sl-cell>
          <sl-cell :border="true" title="手机号" required></sl-cell>
          <sl-cell :border="true" title="手机验证码" required></sl-cell>
        </view>
      </view>
    </view>

    <view class="content-padding-bottom" v-if="!isPreview"></view>
    <view class="foot-container safe-padding-bottom" v-if="!isPreview">
      <div class="op-flex-xy-center op-flex-between op-p-lg">
        <view class="op-flex-1">
          <u-button text="预览" size="small" @click="handlePreview"></u-button>
        </view>
        <view class="op-flex-1 op-m-l-20">
          <u-button type="primary" text="保存配置" size="small" @click="submit()"></u-button>
        </view>
      </div>
    </view>
  </view>
</template>
<script>
import { Toast } from '@/utils/dialog'
import { mapGetters } from 'vuex'
import { handlePath, removeURLParameter, deepClone } from '@/utils/tools.js'
import { actionSheet, chooseFile } from '@/utils/uniapi'
import { uploadMultipleImage } from '@/libs/alioss/uploadFilePublic.js'
import { Alert, Confirm } from '@/utils/dialog'
import { channelModeList } from '@/pages-super-broker/static/index'
import BtnTabs from '@/pages-super-broker/components/BtnTabs.vue'

const defaultImg = {
  1: 'SPIA/images/login/hezuogongying.jpg',
  2: 'SPIA/images/login/laokehu.jpg'
}
const getDefaultImg = (channelMode) => {
  return defaultImg[channelMode] ? defaultImg[channelMode] : defaultImg[1]
}

export default {
  name: 'BrokerBusinessConfigAgent',
  components: { BtnTabs },
  data() {
    return {
      channelModeList: deepClone(channelModeList),
      isPreview: false,
      imgSrc: getDefaultImg(this.currentChannelMode),
      maxCount: 1,
      formData: {
        title: '',
        coverImage: '',
        remark: '',
        id: ''
      },
      isExpanded: true,
      ruleList: [],
      value: 0,
      currentChannelMode: 1,
      dataList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    handlePath,
    handleChannelModeChange({ value }) {
      if (this.isPreview) {
        return
      }
      this.currentChannelMode = value
      const detail = this.dataList.find((item) => item.channelMode === value)
      this.formData.title = detail?.title || ''
      this.formData.remark = detail?.remark || ''
      this.formData.id = detail?.id || ''
      this.imgSrc = detail?.coverImage || getDefaultImg(this.currentChannelMode)
    },
    toggleExpand() {
      this.isExpanded = !this.isExpanded
    },
    handlePreview() {
      if (!this.imgSrc) {
        return this.$Toast('请上传封面图')
      }
      const params = {
        isPreview: true,
        coverImage: this.imgSrc,
        title: this.formData.title,
        remark: this.formData.remark,
        channelMode: this.currentChannelMode
      }
      this.$jumpTo({ name: 'broker-business-config-agent', params })
    },
    async submit() {
      if (!this.validate()) {
        return
      }
      const params = this.$deepClone(this.formData)
      params.coverImage = this.imgSrc
      params.orgId = this.userInfo.orgId
      params.isDefault = 1
      params.type = 'invite_broker_page'
      params.channelMode = this.currentChannelMode
      await uni.showLoading()
      const _api = params.id ? 'broker/confirmConfigUpdate' : 'broker/confirmConfigSave'
      const { status, message } = await this.$http(_api, params).finally(() => uni.hideLoading())
      if (!status) {
        return Toast(message || '失败了，请稍后再试～')
      }
      if (status) {
        this.$Toast('保存成功！')
        this.fetchData(this.currentChannelMode)
        // await asyncdDelay(500)
        // this.handlePreview()
      }
    },
    validate() {
      if (this.formData.title && this.formData.title.length > 30) {
        Toast('标题不能大于30个字符！')
        return false
      }
      if (!this.imgSrc) {
        Toast('请上传封面图')
        return false
      }
      return true
    },

    // 上传图片
    async uploadProfile() {
      if (this.isPreview) {
        return
      }
      const { ossKey } = await this.uploadImage('图片')
      this.imgSrc = ossKey
    },
    // 图片预览
    previewImagesOpen(path) {
      if (!this.isPreview || !path) {
        return
      }
      const _path = removeURLParameter(path)
      uni.previewImage({
        current: _path,
        urls: [_path]
      })
    },
    // 选择图片
    uploadImage(type = '') {
      const sheetList = {
        // camera: '拍照',
        album: '从手机相册选择'
      }
      return new Promise((resolve) => {
        actionSheet(Object.values(sheetList))
          .then((text) => {
            let sourceType = 'album'
            Object.keys(sheetList).forEach((key) => {
              if (sheetList[key] === text.value) {
                sourceType = key
              }
            })
            console.log(sourceType)
            return chooseFile(sourceType, this.maxCount)
          })
          .then(async (filepaths) => {
            const { successList, failList } = await uploadMultipleImage({
              fileList: filepaths
            })
            if (failList.length > 0) {
              Confirm({
                content: type + '上传失败',
                cancelText: '查看详细',
                cancel() {
                  Alert(JSON.stringify(failList[0]))
                }
              })
            }
            resolve({
              status: !!successList.length,
              ossKey: successList[0]?.ossKey
            })
          })
      })
    },
    // 获取商场自定义列表
    async fetchData(channelMode = 1) {
      uni.showLoading({
        title: '加载中'
      })
      const params = {
        orgId: this.userInfo.orgId,
        isDefault: 1,
        type: 'invite_broker_page'
      }
      const res = await this.$http('broker/confirmConfigList', params).finally(() => {
        uni.hideLoading()
      })
      const { status, data } = res
      if (status && data && data.length) {
        this.dataList = data
        this.handleChannelModeChange({ value: channelMode })
      }
    }
  },
  onLoad(options) {
    this.formData.title = options?.title ? options.title : ''
    this.formData.remark = options?.remark ? options.remark : ''
    this.imgSrc = options?.coverImage ? options.coverImage : ''
    this.currentChannelMode = options.channelMode ? parseInt(options.channelMode) : 1
    this.isPreview = options.isPreview === 'true' ? true : false
    uni.setNavigationBarTitle({
      title: '成为合伙人'
    })
    !this.isPreview && this.fetchData()
  }
}
</script>
<style lang="scss" scoped>
/deep/ .u-textarea {
  background: #f4f4f4 !important;
  border-radius: 8rpx;
}

.config-container {
  position: relative;
  box-sizing: border-box;
  min-height: 100vh;
  padding-bottom: 24rpx;
  .image-panel {
    position: relative;
    .image-content-editBg {
      position: absolute;
      width: 100%;
      height: 400rpx;
      opacity: 0.7;
      background: #000000;
    }
    .image-btn {
      position: absolute;
      height: 400rpx;
    }
  }

  .image-tips {
    padding: 24rpx 0;
    font-size: 24rpx;
    text-align: center;
    background: #fff;
  }

  .config-panel {
    background-color: #ffffff;
    .preview-content {
      padding: 33rpx 24rpx 36rpx 24rpx;
    }
    .config-title {
      font-weight: 600;
      font-size: 30rpx;
      color: #333333;
    }
    .config-content {
      font-weight: 400;
      font-size: 26rpx;
      color: #333333;
      letter-spacing: 0;
      line-height: 42rpx;
    }
  }
  .invited-panel {
    position: relative;
    .invited-panel-editBg {
      position: absolute;
      width: 100%;
      height: 100%;
      z-index: 999;
    }
    .invited-panel-editBg-text {
      font-weight: 400;
      font-size: 40rpx;
      color: #ff0000;
      letter-spacing: 0;
    }
  }
  .invited-content {
    background-color: #ffffff;
    padding: 24rpx;
    .content-info {
      padding: 24rpx;
      background: #f5f8ff;
      border-radius: 8rpx;
      .function-icon {
        width: 100rpx;
        height: 100rpx;
        margin-right: 24rpx;
        color: #fff;
        border-radius: 8rpx;
      }
      .function-title {
        margin-bottom: 8rpx;
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
      }

      .function-desc {
        font-weight: 400;
        font-size: 24rpx;
        color: #333333;
      }
    }
  }
  .rule-panel {
    background-color: #ffffff;
    padding: 0 24rpx 24rpx 24rpx;
    .rule-head {
      font-weight: 400;
      font-size: 28rpx;
      color: #333333;
      padding-top: 30rpx;
      padding-bottom: 24rpx;
    }
    .icon-isExpanded {
      font-weight: 400;
      font-size: 24rpx;
      color: #4378ff;
    }
    .rule-content {
      padding-top: 19rpx;
    }
    .rule-content-info-content {
      padding: 24rpx;
      background: #f1f8ff;
      border: 1rpx solid #c9e3ff;
      border-radius: 8rpx;
    }
    .rule-content-info-name {
      font-weight: 400;
      font-size: 30rpx;
      color: #333333;
    }
    .rule-content-info-item {
      font-weight: 400;
      font-size: 28rpx;
      color: #333333;
    }
  }
  .cooperate-panel {
    background-color: #ffffff;
    padding: 0 24rpx 24rpx 24rpx;
    .form-item-label {
      width: 90px;
      margin-right: 10px;
      font-size: 14px;
      line-height: 24px;
      color: #323233;

      &.required::after {
        margin-right: 2px;
        color: #ee0a24;
        content: '*';
      }
    }
    .form-item-content {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
  }
  .content-padding-bottom {
    padding-bottom: 170rpx;
  }
  .foot-container {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 999;
    box-shadow: 0px 0px 15rpx 0rpx rgba(0, 0, 0, 0.1);
  }
}
</style>
