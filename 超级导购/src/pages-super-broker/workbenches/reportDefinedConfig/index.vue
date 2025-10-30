<template>
  <view class="report-defined-config">
    <!-- 分类选择 -->
    <BtnTabs v-model="currentChannelMode" :list="channelModeList" :disabled="loading" @change="getFieldsConfigList" />
    <view class="form-section-wrapper">
      <view class="form-section">
        <view class="form-section-header op-flex op-flex-y-center op-m-b-lg">
          <sl-image width="48rpx" height="48rpx" src="/SPIAMP001/images/customer/kehu.png"></sl-image>
          <view class="form-section-title op-m-l-base">客户信息</view>
        </view>

        <u-divider text="报备填写字段" textSize="30rpx"></u-divider>

        <!-- 客户信息表单字段 -->
        <view class="form-content">
          <!-- 姓名 手机号 所在地区 详细地址 不配置 -->
          <view class="form-item op-flex op-flex-y-center op-m-b-base" v-for="(item, index) in formList" :key="index">
            <view class="form-item-remove">
              <u-icon name="minus-circle" color="#4378FF" :size="18" @click="removeField(index, item)" v-if="index >= 4"></u-icon>
            </view>
            <view
              class="form-item-label op-flex op-flex-y-center op-m-l-base op-flex-1 op-flex-between"
              :style="{ background: index >= 4 ? '#f1f5ff' : '#F4F4F4' }"
            >
              <view class="op-flex-1 op-flex op-flex-y-center">
                <view class="form-item-index" :style="{ background: index >= 4 ? '#c8d7ff' : '#D8D8D8' }">{{ index + 1 }}</view>
                <view>{{ item.label }}</view>
              </view>
              <view class="op-flex op-flex-y-center">
                <view v-if="index > 4">
                  <u-icon name="arrow-upward" color="#4378FF" :size="20" @click="upField(index, item)"></u-icon>
                </view>
                <view class="op-m-l-base" v-if="index < formList.length - 1 && index >= 4">
                  <u-icon name="arrow-downward" color="#4378FF" :size="20" @click="downField(index, item)"></u-icon>
                </view>
              </view>
            </view>
          </view>

          <!-- 附件 备注 语音备注不配置 -->
          <view class="form-item op-flex op-flex-y-center op-m-b-base">
            <view class="form-item-remove"></view>
            <view class="form-item-label op-flex op-flex-y-center op-m-l-base op-flex-1 op-flex-between" :style="{ background: '#F4F4F4' }">
              <view class="op-flex-1 op-flex op-flex-y-center">
                <view class="form-item-index" :style="{ background: '#D8D8D8' }">{{ formList.length + 1 }}</view>
                <view>附件</view>
              </view>
            </view>
          </view>
          <view class="form-item op-flex op-flex-y-center op-m-b-base">
            <view class="form-item-remove"></view>
            <view class="form-item-label op-flex op-flex-y-center op-m-l-base op-flex-1 op-flex-between" :style="{ background: '#F4F4F4' }">
              <view class="op-flex-1 op-flex op-flex-y-center">
                <view class="form-item-index" :style="{ background: '#D8D8D8' }">{{ formList.length + 2 }}</view>
                <view>备注</view>
              </view>
            </view>
          </view>
          <view class="form-item op-flex op-flex-y-center op-m-b-base">
            <view class="form-item-remove"></view>
            <view class="form-item-label op-flex op-flex-y-center op-m-l-base op-flex-1 op-flex-between" :style="{ background: '#F4F4F4' }">
              <view class="op-flex-1 op-flex op-flex-y-center">
                <view class="form-item-index" :style="{ background: '#D8D8D8' }">{{ formList.length + 3 }}</view>
                <view>语音备注</view>
              </view>
            </view>
          </view>
        </view>

        <!--  可添加填写字段  -->
        <u-divider text="可添加填写字段" textSize="30rpx"></u-divider>
        <view class="form-content">
          <view class="form-item" v-for="(item, index) in fieldsList" :key="index">
            <view class="op-flex op-flex-y-center op-m-b-base" v-show="hasShow(item)">
              <view class="form-item-add">
                <u-icon name="plus-circle" color="#4378FF" :size="18" @click="addField(item)"></u-icon>
              </view>
              <view class="form-item-label op-m-l-base op-flex-1">
                <view>{{ item.label }}</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <!-- 底部保存按钮 -->
    <view class="footer-button u-safe-area-inset-bottom">
      <view class="button-item" @click="onPreview">预览</view>
      <view class="button-item primary-btn" @click="saveForm">保存配置</view>
    </view>
    <u-popup ref="popup" title="预览" :round="10" :show.sync="showPreview" @close="showPreview = false" mode="center" closeable>
      <definedConfigCard :formList="formList" />
    </u-popup>
  </view>
</template>
<script>
import { Toast } from '@/utils/dialog'
import { mapGetters } from 'vuex'
import { deepClone } from '@/utils/tools'
import { channelModeList } from '@/pages-super-broker/static/index'
import definedConfigCard from './components/definedConfigCard'
import BtnTabs from '@/pages-super-broker/components/BtnTabs.vue'

export default {
  name: 'ReportDefinedConfig',
  components: {
    definedConfigCard,
    BtnTabs
  },
  data() {
    return {
      channelModeList: deepClone(channelModeList),
      // 必填
      requiredList: [
        {
          label: '姓名',
          value: 'name',
          type: 'input',
          placeholder: '请输入'
        },
        {
          label: '手机号',
          value: 'phone',
          type: 'input',
          placeholder: '请输入'
        },
        {
          label: '所在地区',
          value: 'regionName',
          type: 'pick',
          placeholder: '请选择'
        },
        {
          label: '详细地址',
          value: 'address',
          type: 'input',
          placeholder: '请输入'
        }
      ],
      // 表单显示字段列表
      formList: [],
      // 字段列表
      fieldsList: [],
      showPreview: false,
      currentChannelMode: 1,
      currentId: '',
      defaultFieldsList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    hasShow(item) {
      return !this.formList.some((field) => field.value === item.value)
    },
    addField(item) {
      const isSelected = this.formList.find((x) => x.value === item.value)
      if (isSelected) {
        Toast('该字段已存在')
        return
      }
      this.formList.push(item)
    },
    removeField(index, item) {
      this.formList.splice(index, 1)
    },
    upField(index) {
      if (index > 4) {
        const item = this.formList[index]
        this.formList.splice(index, 1)
        this.formList.splice(index - 1, 0, item)
      }
    },
    downField(index) {
      if (index < this.formList.length - 1) {
        const item = this.formList[index]
        this.formList.splice(index, 1)
        this.formList.splice(index + 1, 0, item)
      }
    },
    async saveForm() {
      const fieldsShow = this.formList.slice(4, this.formList.length)
      console.log('fieldsShow===')
      console.log(fieldsShow)
      // 选中字段必填
      fieldsShow.length &&
        fieldsShow.forEach((item) => {
          item.required = true
        })
      const params = {
        orgId: this.userInfo?.orgId,
        fieldsShow: JSON.stringify(fieldsShow),
        channelMode: this.currentChannelMode
      }
      if (this.currentId) {
        params.id = this.currentId
      }
      const api = this.currentId ? 'broker/updateFieldsConfig' : 'broker/saveFieldsConfig'
      const { status, data } = await this.$http(api, params)
      if (!status) {
        return
      }
      this.$Toast('保存成功')
      this.formList = []
      this.getFieldsConfigList()
    },
    onPreview() {
      this.showPreview = true
    },
    // 参数 1：获取所有字段；11：获取默认字段
    async fetchFields(id = '1') {
      const params = {
        id
      }
      const { status, data } = await this.$http('broker/getFieldsConfigInfo', params)
      if (!status) {
        return []
      }
      if (data && data.fieldsShow) {
        return JSON.parse(data.fieldsShow)
      }
      return []
    },
    async getFieldsConfigList() {
      const params = {
        orgId: this.userInfo?.orgId,
        isDefault: 1,
        channelMode: this.currentChannelMode
      }
      const { status, data } = await this.$http('broker/getFieldsConfigList', params)
      if (!status) {
        return
      }
      if (data && data.length) {
        this.formList = this.$deepClone(this.requiredList).concat(JSON.parse(data[0].fieldsShow))
        this.currentId = data[0].id
      } else {
        this.currentId = ''
        this.formList = this.$deepClone(this.requiredList).concat(this.defaultFieldsList)
      }
    },
    async initData() {
      this.fieldsList = await this.fetchFields('1')
      this.defaultFieldsList = await this.fetchFields('11')
      this.getFieldsConfigList()
    }
  },
  onLoad(options) {
    this.formList = this.$deepClone(this.requiredList)
    this.initData()
  }
}
</script>
<style lang="scss" scoped>
:root {
  --color-primary: #4378ff;
}
.report-defined-config {
  .form-section-wrapper {
    padding: 24rpx 24rpx 200rpx 24rpx;
  }
  .form-section {
    padding: 24rpx;
    background-color: #fff;
    border-radius: 24rpx;
    .form-section-title {
      font-size: 34rpx;
      font-weight: 600;
    }
  }
  .form-content {
    font-size: 28rpx;
    padding: 0 12rpx;
  }
  .form-item-label {
    background: #f1f5ff;
    height: 80rpx;
    line-height: 80rpx;
    border-radius: 8rpx;
    font-size: 30rpx;
    color: #333333;
    padding: 0 16rpx;
    box-sizing: border-box;
  }
  .form-item-index {
    width: 40rpx;
    height: 40rpx;
    background: #c8d7ff;
    line-height: 40rpx;
    border-radius: 50%;
    margin-right: 14rpx;
    text-align: center;
    font-size: 30rpx;
    color: #333333;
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
      line-height: 100rpx;
      text-align: center;
      border: 1px solid #979797;
      border-radius: 8rpx;
      box-sizing: border-box;
      width: 339rpx;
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
}
</style>
