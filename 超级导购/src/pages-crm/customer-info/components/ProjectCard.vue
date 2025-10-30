<template>
  <div>
    <div class="info-card-panel" v-if="projectDetail" @click="goToProjectDetail">
      <div class="info-card op-p-base">
        <div class="info-card-title">项目信息</div>
        <div class="op-p-t-sm info-card-label">
          <div class="op-p-t-sm">
            项目名称：
            <view class="desc">{{ projectDetail.name || '' }}</view>
          </div>
          <div class="op-p-t-sm">
            楼盘名称：
            <view class="desc">{{ projectDetail.houseProjectName || '' }}</view>
          </div>
        </div>
        <div class="mark" v-if="projectDetail.currentNodeName">
          {{ `当前节点：${projectDetail.currentNodeName}` }}
          <div class="mark-triangle"></div>
        </div>
        <sl-image-custom
          v-if="projectDetail.auditStatus"
          width="130rpx"
          mode="widthFix"
          :src="getFlowState(projectDetail.auditStatus)"
          bgColor="transparent"
          :showLoading="false"
          class="img"
        ></sl-image-custom>
      </div>
    </div>
    <div v-if="prompt" class="info-card-panel">
      <div class="info-card op-p-base">
        <div class="info-card-label">
          {{ prompt }}
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import env from '@/utils/env'
import { Alert } from '@/utils/dialog'
export default {
  props: {
    zhHomeCustomerCOCustomerId: {
      type: String,
      default: ''
    },
    serviceId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      projectDetail: null,
      imgPath: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/flow/`,
      prompt: ''
    }
  },
  watch: {
    serviceId: {
      deep: true,
      immediate: true,
      async handler(val) {
        console.log(7787878, val && this.zhHomeCustomerCOCustomerId !== '', val, this.zhHomeCustomerCOCustomerId)
        if (val !== 'undefined' && this.zhHomeCustomerCOCustomerId !== 'undefined') {
          const { status, data, code, message } = await this.$http(
            'common/getInfoZhhome',
            { serviceId: this.serviceId },
            { hasToast: false }
          )
          console.log(78788, data, code, message)
          if (!status) {
            if (code === '372105') {
              this.prompt = message
            }
            return
          }
          this.projectDetail = data
        }
      }
    },
    zhHomeCustomerCOCustomerId: {
      deep: true,
      immediate: true,
      async handler(val) {
        console.log(7787878, val, this.serviceId)
        if (val !== 'undefined' && this.serviceId !== 'undefined') {
          const { status, data, code, message } = await this.$http(
            'common/getInfoZhhome',
            { serviceId: this.serviceId },
            { hasToast: false }
          )
          if (!status) {
            if (code === '372105') {
              this.prompt = message
            }
            return
          }
          this.projectDetail = data
        }
      }
    }
  },
  methods: {
    goToProjectDetail() {
      Alert(
        `是否复制链接到浏览器查看施工进度？`,
        () => {
          let fileLink = ''
          if (env.nodeEnvType === 'PRO') {
            fileLink = `https://ai.oppein.com/super-decoration/#/pages-common/h5/publish?toPath=projectDetail&customerId=${this.zhHomeCustomerCOCustomerId}`
          } else {
            fileLink = `https://aiuat.oppein.com/super-decoration/#/pages-common/h5/publish?toPath=projectDetail&customerId=${this.zhHomeCustomerCOCustomerId}`
          }
          this.$copyText(fileLink)
        },
        '点击复制'
      )
    },
    getFlowState(value) {
      const iconMap = {
        APPLYING: 'undo',
        REFUSE: 'refuse',
        PASS: 'done'
      }
      if (!iconMap[value]) return ''
      return this.imgPath + iconMap[value] + '.png'
    }
  }
}
</script>
<style lang="scss" scoped>
.info-card-panel {
  position: relative;
  padding: 0 24rpx 24rpx;
  .info-card {
    background: white;
    border-radius: 24rpx;
    box-shadow: 10rpx 10rpx 10rpx 0 rgba(0, 0, 0, 0.1);
    &-title {
      font-weight: 600;
    }
    &-label {
      font-size: 28rpx;
    }
  }
  .mark {
    position: absolute;
    padding: 0 10rpx;
    height: 42rpx;
    line-height: 42rpx;
    font-size: 24rpx;
    background: #4378ff;
    color: #fff;
    border-radius: 8rpx 8rpx 0 8rpx;
    text-align: center;
    right: 15rpx;
    top: 15rpx;
    &-triangle {
      position: absolute;
      width: 10rpx;
      height: 6rpx;
      background: linear-gradient(to top left, transparent 50%, #4378ff 50%);
      right: 0;
    }
  }
  .img {
    position: absolute;
    right: 40rpx;
    top: 40rpx;
  }
  .desc {
    max-width: 420rpx;
    display: inline-block;
    vertical-align: top;
  }
}
</style>
