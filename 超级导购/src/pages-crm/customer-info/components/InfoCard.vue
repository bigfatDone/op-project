<template>
  <div class="info-card-panel op-p-lg" v-if="detail">
    <div class="info-card op-p-base">
      <div class="op-flex-y-center op-flex-between">
        <div class="base-info">
          <div class="head-line op-flex op-flex-y-center op-m-b-sm">
            <div class="name-info op-nowrap" @longpress="$copyText(detail.name || '暂无姓名', '客户名称')">
              {{ detail.name || '暂无姓名' }}
            </div>
          </div>

          <view class="op-flex op-flex-y-center op-m-b-sm">
            <div v-if="sourceChannel.length" class="sourceChannel-tag op-nowrap" @click="showSourceChannel">
              {{ sourceChannel[0] || '未知' }}
              <i class="iconfont icon-xiangyou" v-if="sourceChannel.length > 1"></i>
            </div>

            <div class="score-panel op-flex op-flex-items-end op-m-l-lg">
              <span class="score-number op-flex op-flex-items-end op-m-r-sm">
                {{ detail.activeScore || 0 }}
                <span class="score-unit">分</span>
              </span>

              <u-icon name="question-circle" size="28rpx" color="#999" @click="showScoreInfo"></u-icon>
            </div>
          </view>

          <div class="info-line op-flex" @longpress="$copyText(detail.tel || '无', '电话')">
            <u-icon name="phone-fill" size="32rpx" color="#999"></u-icon>
            <text v-if="detail.tel" class="op-m-l-sm" @click.stop="makePhoneCall()">
              {{ detail.tel }}
            </text>
            <span v-else class="op-m-l-sm">暂无电话</span>
            <sl-crm-tel-decrypt
              class="op-m-l-10"
              :tel="detail.tel"
              :customerId="detail.customerId"
              :serviceId="detail.serviceId"
              :orderId="detail.orderId"
              scene="customer_tel"
              @telDecrypt="
                (tel) => {
                  tel && (customerInfo.serviceNoInfo.tel = tel)
                }
              "
            ></sl-crm-tel-decrypt>
          </div>
          <div class="info-line op-flex">
            <u-icon name="map-fill" size="28rpx" color="#999"></u-icon>
            <text v-if="detail.regionText || detail.address" class="op-m-l-sm" @click.stop="showAddress">
              {{ (detail.regionText && detail.regionText.split('.').join('')) || '' }}{{ detail.address || '' }}
            </text>
            <span v-else class="op-m-l-sm">暂无地址</span>
          </div>
        </div>
        <div class="head-picture op-flex-column op-flex-y-center">
          <img class="head-picture-img" :src="detail.faceUrl || defaultHead" />
        </div>
        <div class="link" @click.stop="saveAndSync" v-if="synchronizationPermission">同步到臻惠家装</div>
      </div>
      <div class="info-box">
        <view class="brand-category-box op-p-base">
          <view class="op-font-base">服务单:</view>
          <view>
            <view v-for="(item, index) in serviceOrderList" :key="index" class="op-p-y-sm op-flex-y-center" @click="gotoOrderInfo(item)">
              <view class="brand-category-title">
                <u-icon
                  :label="`${item.brandName}${item.categoryName}（${item.customerStatusText}）`"
                  labelPos="left"
                  labelSize="24rpx"
                  labelColor="#333"
                  name="arrow-right-double"
                  color="#4367ff"
                  size="12"
                ></u-icon>
              </view>
              <span class="op_repair" v-if="item.append"></span>
            </view>
          </view>
        </view>
        <view class="info-box op-p-base" v-if="showMore">
          <div class="op-flex">
            <div class="info-line op-flex-1" @longpress="$copyText(formatDate(detail.createDt, 'yyyy-MM-dd HH:mm'), '创建时间')">
              <span class="title">创建：</span>
              <span>{{ formatDate(detail.createDt, 'yyyy-MM-dd HH:mm') }}</span>
            </div>
            <div class="info-line op-flex-1" @longpress="$copyText(detail.remark || '无', '备注')">
              <span class="title">备注：</span>
              {{ detail.remark || '暂无' }}
            </div>
          </div>
          <div class="op-flex op-m-t-sm">
            <div class="info-line op-m-t-sm op-flex-1" @longpress="$copyText(detail.shopName || '未知', '门店')">
              <span class="title">门店：</span>
              {{ detail.shopName || '未知' }}
            </div>
            <div class="info-line op-m-t-sm op-flex-1" @longpress="$copyText(detail.salesman || '未知', '导购')">
              <span class="title">导购：</span>
              {{ detail.salesman || '未知' }}
            </div>
          </div>

          <div class="tag-panel op-flex-y-center op-m-t-lg" v-if="labelList.length">
            <div class="title op-m-r-lg">客户标签</div>
            <div class="op-flex-1 op-flex op-flex-wrap">
              <div class="item op-p-x-lg" v-for="item in labelList" :key="item.htmlKey">{{ item.name }}</div>
            </div>
          </div>

          <div class="tag-panel op-flex-y-center op-m-t-lg" v-if="labelListWxcp.length">
            <div class="title op-m-r-lg">企微标签</div>
            <div class="item op-p-x-lg" v-for="item in labelListWxcp" :key="item.htmlKey">{{ item.name }}</div>
          </div>
        </view>

        <view class="op-flex-xy-center op-p-t-30" @click="showMore = !showMore">
          <u-icon
            :label="`点击${showMore ? '收起' : '查看'}其他信息`"
            labelPos="left"
            labelSize="24rpx"
            labelColor="#4367ff"
            :name="showMore ? 'arrow-up' : 'arrow-down'"
            color="#4367ff"
            size="12"
          ></u-icon>
        </view>
      </div>
    </div>
  </div>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { DEFAULT_HEAD } from '@/utils/_var'
import { formatDate, objectToQuery } from '@/utils/tools'
import { ShowInfo, Confirm, Alert } from '@/utils/dialog'
import env from '@/utils/env'
export default {
  props: {
    serviceType: {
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
      defaultHead: DEFAULT_HEAD,
      smartShopIsApply: false,
      showMore: false,
      synchronizationPermission: false
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName', 'customerInfo', 'userMenuPermission']),
    detail() {
      this.getSynchronizationPermission()
      return this.customerInfo ? this.customerInfo.serviceNoInfo : null
    },
    serviceOrderList() {
      return this.customerInfo ? this.customerInfo.serviceOrderList : []
    },
    showSaveAndSyncBtn() {
      const list = this.customerInfo ? this.customerInfo.serviceOrderList : []
      if (list.length) {
        const find = list.find((item) => {
          return item.category === 'category_zhuangxiu'
        })
        if (find) {
          return true
        } else {
          return false
        }
      } else {
        return false
      }
    },
    labelList() {
      return this.customerInfo ? this.customerInfo.labelListFormat : []
    },
    labelListWxcp() {
      return this.customerInfo ? this.customerInfo.labelListWxcp : []
    },
    sourceChannel() {
      const sourceChannel = this.detail ? this.detail.sourceChannel : ''
      const list = sourceChannel.split('') || []
      const txt = []
      if (list.length) {
        for (let i = 0; i < list.length; i += 3) {
          const t = this.getDictCodeName('ROOT_MTDS_source_channel', `ROOT_MTDS_source_channel_${list[i]}${list[i + 1]}${list[i + 2]}`)
          txt.push(t)
        }
      }
      return txt
    }
  },
  methods: {
    ...mapActions(['checkUserMenuToPost']),
    async getSynchronizationPermission() {
      await this.checkUserMenuToPost({
        permission: ['app/serviceNo_synchronization']
      })
      this.synchronizationPermission = this.userMenuPermission['app/serviceNo_synchronization']
    },
    // 同步到臻惠家装
    saveAndSync() {
      uni.showLoading({ mask: true, title: '同步中...' })
      this.$http('common/getSyncZhHome', { serviceId: this.serviceId })
        .catch((err) => {})
        .then((res) => {
          console.log(7878, res)
          uni.hideLoading()
          if (!res.status) {
            return
          }
          Alert(
            `装修客户已同步创建，是否复制链接到浏览器查看？`,
            () => {
              this.$http(
                'customer/selectCustomerService',
                {
                  telEncrypt: false,
                  serviceId: this.serviceId
                },
                { hasToast: true, loading: '正在复制' }
              ).then((result) => {
                if (!result.status) {
                  return
                }
                const find =
                  result.data &&
                  result.data.relationBusinessList &&
                  result.data.relationBusinessList.find((e) => e.businessType === 'zhhome_decoration_project')
                if (find?.businessId) {
                  let fileLink = ''
                  if (env.nodeEnvType === 'PRO') {
                    fileLink = `https://ai.oppein.com/super-decoration/#/pages-common/h5/publish?customerId=${find?.businessId}`
                  } else {
                    fileLink = `https://aiuat.oppein.com/super-decoration/#/pages-common/h5/publish?customerId=${find?.businessId}`
                  }
                  this.$copyText(fileLink)
                  uni.$emit('showProjectCard', { customerId: find?.businessId })
                }
              })
            },
            '点击复制'
          )
        })
    },
    formatDate,
    showSourceChannel() {
      ShowInfo('渠道来源', this.sourceChannel.join('.') || '未知')
    },
    showScoreInfo() {
      ShowInfo('活跃度分', '活跃度分是指根据消费者的线上行为轨迹及导购的跟进服务的综合评分。评分越高，代表客户越活跃，意向更高。')
    },
    showAddress() {
      let address = (this.detail.regionText && this.detail.regionText.split('.').join('')) || ''
      address += this.detail.address || ''
      Confirm({
        title: '地址',
        content: address,
        confirmText: '复制内容',
        confirm: () => {
          this.$copyText(address, '地址')
        }
      })
      // ShowInfo('地址', address)
    },
    makePhoneCall() {
      this.customerInfo.makePhoneCall()
    },
    async gotoOrderInfo(item) {
      // 跳转到服务单详情
      const params = {
        serviceId: item.serviceId,
        fromType: 'self',
        serviceType: this.serviceType,
        serviceOrderId: item.id
      }
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.aiUrl}/serviceNo/#/pages/serviceNo/serviceOrderInfo?${objectToQuery(params)}`),
          title: '服务单详情'
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.info-card-panel {
  position: relative;
  .info-card {
    background: linear-gradient(180deg, #d1deff 0%, #f3f6ff 43%, #ffffff 100%);
    border-top-left-radius: 24rpx;
    border-top-right-radius: 24rpx;
    border-bottom-left-radius: 12rpx;
    border-bottom-right-radius: 12rpx;
  }

  .head-picture {
    //position: absolute;
    //right: $uni-spacing-row-lg * 2;
    //top: 0;
    .head-picture-img {
      width: 120rpx;
      height: 120rpx;
      border-radius: 70rpx;
      border: 4rpx solid #ffffff;
      //margin-bottom: -12rpx;
    }
    .contact {
      width: 147rpx;
      height: 50rpx;
      background: linear-gradient(90deg, #0ee3bb 0%, #06c285 100%);
      border-radius: 25rpx;
      .icon-panel {
        width: 30rpx;
        height: 30rpx;
        background-color: #fff;
        border-radius: 15rpx;
        text-align: center;
        margin: 0 11rpx;
      }
      .txt {
        font-size: 28rpx;
        font-weight: 500;
        color: #ffffff;
      }
    }
  }

  .base-info {
    width: 530rpx;
  }
  .info-box::before {
    content: '';
    display: block;
    margin-top: $uni-spacing-row-lg;
    height: $uni-spacing-row-lg;
    border-top: 1px solid #e5eaf0;
  }
  .head-line {
    .name-info {
      height: 59rpx;
      font-size: 38rpx;
      font-weight: 500;
      color: #333333;
      line-height: 59rpx;
    }
  }
  .sourceChannel-tag {
    height: 40rpx;
    background: #4378ff;
    border-radius: 4px;
    font-size: 24rpx;
    font-weight: 400;
    color: #ffffff;
    line-height: 40rpx;
    padding: 0 8rpx;
    max-width: 200rpx;
  }
  .score-panel {
    margin-left: 10rpx;
    .score-number {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
      line-height: 32rpx;
    }
    .score-unit {
      font-size: 22rpx;
      font-weight: 600;
      color: #333;
      line-height: 32rpx;
    }
    .icon-xinxi {
      display: inline-block;
      width: 24rpx;
      height: 24rpx;
      font-size: 24rpx;
      color: #999999;
      margin-left: 5rpx;
    }
  }
  .info-line {
    width: 100%;
    line-height: 33rpx;
    font-size: 24rpx;
    height: 33rpx;
    font-weight: 400;
    color: #666666;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    word-break: break-all;
    .title {
      font-weight: 600;
      color: #666666;
    }
  }

  .tag-panel {
    border-radius: 12rpx;
    .title {
      width: 96rpx;
      height: 33rpx;
      font-size: 24rpx;
      font-weight: 500;
      color: #666666;
      line-height: 33rpx;
    }
    .item {
      height: 50rpx;
      background: #f0f5ff;
      border-radius: 8rpx;

      font-size: 24rpx;
      font-weight: 400;
      color: #4378ff;
      line-height: 50rpx;

      margin: 8rpx 8rpx 8rpx 0;
    }
  }

  .brand-category-box {
    background: #f4faf9;
    border-radius: 8rpx;
  }
  .brand-category-title {
    font-size: 24rpx;
    font-weight: 400;
    color: #333;
  }
}
.link {
  position: absolute;
  top: 200rpx;
  right: 40rpx;
  font-size: 24rpx;
  color: #4378ff;
  text-decoration: underline;
  text-decoration-color: #4378ff;
}
</style>
