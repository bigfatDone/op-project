<script>
import BusinessConfigCard from '@/pages-super-broker/components/businessConfig/BusinessConfigCard.vue'
import { Toast } from '@/utils/dialog'
import { mapGetters } from 'vuex'

export default {
  name: 'BusinessConfigForm',
  components: { BusinessConfigCard },
  data() {
    return {
      form: {
        title: '',
        type: 'arrive_shop_gift_page',
        attachments: [],
        remark: '',
        buttonName: '同意'
      },
      showPreview: false,
      id: null,
      index: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  onLoad({ id, index }) {
    this.id = id || null
    this.index = index || 0
  },
  onShow() {
    if (this.id) {
      uni.setNavigationBarTitle({ title: '编辑样式' })
      this.fetchData()
    }
  },
  methods: {
    validate() {
      if (!this.form.title) {
        Toast('请填写标题')
        return false
      }
      if (this.form.title && this.form.title.length > 30) {
        Toast('标题不能大于30个字符！')
        return false
      }
      if (!this.form.attachments.length) {
        Toast('上传封面图')
        return false
      }
      if (!this.form.buttonName) {
        Toast('请填写确认按钮名')
        return false
      }
      if (this.form.buttonName && this.form.buttonName.length > 5) {
        Toast('按钮名称不能大于5个字符！')
        return false
      }
      if (this.form.remark && this.form.remark.length > 50) {
        Toast('备注不能大于50个字符！')
        return false
      }
      return true
    },
    async fetchData() {
      this.form.orgId = this.userInfo.orgId
      const { status, data } = await this.$http('broker/confirmConfigInfo', { id: this.id })
      if (status) {
        this.form = Object.assign(this.form, data)
      }
    },
    async saveAttach() {
      if (!this.validate()) {
        return
      }
      this.form.orgId = this.userInfo.orgId
      await uni.showLoading()
      const _api = this.id ? 'broker/confirmConfigUpdate' : 'broker/confirmConfigSave'
      const { status, message } = await this.$http(_api, this.form).finally(() => uni.hideLoading())
      if (!status) {
        return Toast(message || '失败了，请稍后再试～')
      }
      if (status) {
        Toast('保存成功')
        uni.$emit('REFRESH_BUSINESS_CONFIG', { item: this.form, tabsIndex: this.id ? this.index : -1 })
        setTimeout(() => {
          uni.navigateBack()
        }, 300)
      }
    },
    onPreview() {
      if (!this.form.title) {
        return Toast('请填写标题')
      }
      if (!this.form.attachments.length) {
        return Toast('上传封面图')
      }
      this.showPreview = true
    }
  }
}
</script>

<template>
  <view class="business-config-form">
    <view class="form-item">
      <view class="form-item__label" :class="{ required: true }">标题</view>
      <view class="form-item__value">
        <u--textarea v-model="form.title" placeholder="请输入内容" :maxlength="20" count></u--textarea>
      </view>
    </view>
    <view class="form-item">
      <view class="form-item__label" :class="{ required: true }">图片</view>
      <view class="form-item__value">
        <view style="display: flex; flex-direction: column">
          <view style="color: var(--color-danger-primary); font-size: 24rpx; margin-bottom: 41rpx">
            不超过9张，且每个大小不超过10M，图片的比例建议为1∶1或4∶3
          </view>
          <sl-upload v-model="form.attachments" :maxCount="9" :maxSize="10 * 1024 * 1024"></sl-upload>
        </view>
      </view>
    </view>
    <view class="form-item">
      <view class="form-item__label">备注说明</view>
      <view class="form-item__value">
        <u--textarea v-model="form.remark" placeholder="请输入内容" style="margin-top: 12rpx" :maxlength="50" count></u--textarea>
      </view>
    </view>
    <view class="form-item">
      <view class="form-item__label" :class="{ required: true }">确认按钮名</view>
      <view class="form-item__value">
        <u--input type="text" v-model="form.buttonName" disabledColor="#ffffff" placeholder="请输入名称"></u--input>
        <view style="font-size: 20rpx; color: #999; margin-top: 12rpx">按钮最多输入五个字符</view>
      </view>
    </view>
    <view class="footer-button u-safe-area-inset-bottom">
      <view class="button-item" @click="onPreview">预览</view>
      <view class="button-item primary-btn" @click="saveAttach">保存</view>
    </view>
    <u-popup ref="popup" title="预览" :show.sync="showPreview" @close="showPreview = false" mode="center" closeable>
      <view style="padding: 24rpx">
        <BusinessConfigCard :item="form" />
      </view>
    </u-popup>
  </view>
</template>

<style scoped lang="scss">
:root {
  --color-primary: #4378ff;
  --color-membership-primary: #ff853f;
  --color-danger-primary: #e62424;
}
.business-config-form {
  padding: 24rpx 24rpx 160rpx;
  margin: 24rpx;
  box-sizing: border-box;
  width: 702rpx;
  background: #fff;
  border-radius: 12rpx;
  .form-item {
    display: flex;
    flex-direction: column;
    margin-bottom: 24rpx;
    &__label {
      height: 45rpx;
      font-family: PingFangSC-Semibold;
      font-weight: 600;
      font-size: 32rpx;
      color: #333333;
      margin-bottom: 24rpx;
    }
    &__value {
    }
  }
}
::v-deep .u-textarea,
::v-deep .u-input {
  background-color: #f4f4f4 !important;
}
.footer-button {
  display: flex;
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 160rpx;
  background-color: #ffffff;
  padding-left: 24rpx;
  padding-right: 24rpx;
  padding-top: 24rpx;
  box-sizing: border-box;
  justify-content: space-between;
  .button-item {
    height: 100rpx;
    width: 339rpx;
    line-height: 100rpx;
    text-align: center;
    border: 1px solid #979797;
    border-radius: 8rpx;
    box-sizing: border-box;
    font-weight: 400;
    font-size: 36rpx;
    color: #333333;
  }
  .primary-btn {
    background: var(--color-primary);
    border-radius: 8rpx;
    color: #fff;
    border: solid 1rpx var(--color-primary);
  }
}
::v-deep .u-popup__content {
  background-color: transparent !important;
}
.required {
  &:before {
    content: '*';
    color: var(--color-danger-primary);
    height: 45rpx;
    line-height: 45rpx;
    width: 20rpx;
    margin-right: 4rpx;
  }
}
</style>
