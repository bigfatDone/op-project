<template>
  <view class="customer__service-no">
    <view class="scroll-content">
      <sl-scroll-list ref="opScrollList" :list="serviceNoList" :total="total" :loading="loadingStatus" :bottom="80">
        <view slot="content" class="info-card-panel">
          <u-checkbox-group v-model="serviceVal" placement="column" @change="checkboxChange">
            <view class="service-list op-m-b-20 info-card" v-for="(item, index) in serviceNoList" :key="index">
              <view class="service-list-checkbox">
                <u-checkbox
                  activeColor="#3D7FFF"
                  labelColor="white"
                  :iconSize="14"
                  shape="circle"
                  :label="item.name"
                  :name="item.id"
                  v-model="item.checked"
                ></u-checkbox>
              </view>
              <view class="service-list-item" @click="gotoPage(item)">
                <div class="op-p-base">
                  <div class="op-flex-y-center op-flex-between">
                    <div class="base-info">
                      <div class="head-line op-flex op-flex-y-center op-m-b-sm">
                        <div class="name-info op-nowrap">
                          {{ item.nickName || '暂无姓名' }}
                        </div>
                        <div
                          class="customer-expand"
                          :class="
                            item.platform === 'mp-weixin' || item.platform === 'sn-weixin'
                              ? 'wechat-color'
                              : item.platform === 'mp-cp' || item.platform === 'app-cp'
                              ? 'wxwork-color'
                              : 'other-color'
                          "
                        >
                          @{{ platform[item.platform] }}
                        </div>
                      </div>

                      <div class="info-line op-flex op-m-t-sm">
                        <u-icon name="phone-fill" size="32rpx" color="#999"></u-icon>
                        <text v-if="item.tel" class="op-m-l-sm">
                          {{ item.tel }}
                        </text>
                        <span v-else class="op-m-l-sm">未填手机号</span>
                      </div>
                      <div class="info-line op-flex op-m-t-sm">
                        <u-icon name="map-fill" size="28rpx" color="#999"></u-icon>
                        <text v-if="item.regionText || item.address" class="op-m-l-sm">
                          {{ (item.regionText && item.regionText.split('.').join('')) || '' }}{{ item.address || '' }}
                        </text>
                        <span v-else class="op-m-l-sm">暂无地址</span>
                      </div>
                    </div>
                    <div class="head-picture op-flex-column op-flex-y-center">
                      <img class="head-picture-img" :src="item.avatarUrl || defaultHead" />
                    </div>
                  </div>
                  <div class="info-box">
                    <div class="op-flex">
                      <div class="info-line op-flex-1">
                        <span class="title">创建：</span>
                        <span>{{ $u.timeFormat(item.createDt, 'yyy-mm-dd hh:MM:ss') || '暂无' }}</span>
                      </div>
                      <div class="info-line op-flex-1 op-p-l-20">
                        <span class="title">备注：</span>
                        {{ item.remark || '暂无' }}
                      </div>
                    </div>
                    <div class="op-flex op-m-t-sm">
                      <div class="info-line op-m-t-sm op-flex-1">
                        <span class="title">门店：</span>
                        {{ item.shopName || '未知' }}
                      </div>
                      <div class="info-line op-m-t-sm op-flex-1 op-p-l-20">
                        <span class="title">跟进人：</span>
                        {{ item.userName || '未知' }}
                      </div>
                    </div>
                  </div>
                </div>
              </view>
            </view>
          </u-checkbox-group>
        </view>
      </sl-scroll-list>
    </view>
    <!-- 全选继承 -->
    <view class="foot-fixed op-bg-fff" :class="systemInfo.osName === 'ios' ? 'safe-ios' : 'op-p-b-20'" v-if="serviceNoList.length">
      <view class="op-p-b-20">
        <u-row>
          <u-col span="3">
            <u-checkbox-group v-model="allCheck">
              <u-checkbox @change="checkChangeAll" name="all" shape="circle" label="全选"></u-checkbox>
            </u-checkbox-group>
          </u-col>
          <u-col span="9">
            <view class="op-flex op-flex-between">
              <view v-for="(button, index) in buttonList" :key="button" @click="operate(button.value)">
                <view :class="index === 2 ? 'op-nowrap' : 'op-m-r-10 op-nowrap'">
                  <view class="op-bg-main op-color-fff" v-if="serviceVal.length">{{ button.label }}</view>
                  <view class="btn" v-else>{{ button.label }}</view>
                </view>
              </view>
            </view>
          </u-col>
        </u-row>
      </view>
    </view>
  </view>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'
import { Confirm } from '@/utils/dialog'
import { asyncdDelay, queryToObject } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'

export default {
  components: {},
  data() {
    return {
      platform: {
        mtds: 'MTDS客户',
        'mp-weixin': '微信', //微信小程序
        'sn-weixin': '微信', //微信公众号
        'app-cp': '企业微信', //企业微信应用
        'mp-cp': '企业微信', //企业微信小程序
        'cp-external': '企业微信外部联系人',
        'mp-alipay': '支付宝小程序',
        'sn-alipay': '支付宝服务号',
        'mp-qq': 'QQ小程序',
        'mp-toutiao': '头条（抖音）小程序',
        'mp-baidu': '百度小程序',
        'sn-weibo': '微博服务号',
        h5: 'H5网页',
        'app-plus': 'APP',
        'face-id': '人脸识别',
        'crm-customer': '服务号'
      },
      buttonList: [
        { label: '解除潜客关系', value: 'unbind' },
        { label: '潜客关系修改', value: 'edit' },
        { label: '删除潜客', value: 'delete' }
      ],
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      serviceNoList: [],
      total: 0,

      allCheck: [],
      serviceVal: [],
      customerId: '',
      defaultHead: DEFAULT_HEAD
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuHref'])
  },
  mounted() {
    // / 设置更多菜单
    this.$nextTick(() => {
      if (this.$refs.opScrollList) {
        if (this.systemInfo.uniPlatform === 'mp-weixin') {
          if (this.systemInfo.windowHeight / 100 > 7.3) {
            this.$refs.opScrollList.scrollListHeight = '93vh'
          } else {
            this.$refs.opScrollList.scrollListHeight = '89vh'
          }
        }
      }
    })
  },
  onLoad(query) {
    this.customerId = query?.customerId
    this.getList()
  },
  // 下拉刷新
  async onPullDownRefresh() {
    this.resetParams()
    await this.getList()
    uni.stopPullDownRefresh()
  },
  methods: {
    ...mapActions(['getListMenuByAccount', 'selectDictMapByCon', 'getDictHierarchyCacheList']),
    checkboxChange(val) {
      this.$nextTick(() => {
        if (this.serviceVal.length === this.serviceNoList.length) {
          this.allCheck = ['all']
        } else {
          this.allCheck = []
        }
      })
    },
    // 全选
    checkChangeAll(e) {
      if (e) {
        this.serviceVal = this.serviceNoList.map((item) => item.id)
      } else {
        this.serviceVal = []
      }
    },
    // 按钮操作
    async operate(type) {
      if (!this.serviceVal.length) {
        return
      }
      if (type === 'unbind') {
        Confirm({
          title: '温馨提示',
          content: '确定解绑这些潜客号？解绑后相关互动记录和互动分值将减去！请慎重操作！！！',
          confirm: async () => {
            const { status, message } = await this.$http('customer/potentialUnbind', {
              ids: this.serviceVal
            })
            if (!status) {
              this.$Toast(message || '解除潜客关系失败')
            } else {
              this.$Toast('解除潜客关系成功')
              this.getList()
            }
          }
        })
      } else if (type === 'edit') {
        const callback = 'on-choose-potential-info-selector-customer'
        uni.$off(callback)
        uni.$on(callback, async (rs) => {
          if (rs && rs.selectDataList && rs.selectDataList[0]) {
            const customer = rs.selectDataList[0]
            const list = this.serviceNoList.filter((item) => this.serviceVal.includes(item.id))
            const name = list.length > 1 ? list[0].nickName + '等多个潜客' : list.length === 1 ? list[0].nickName + '潜客' : ''
            console.log('customer', customer, list)
            await asyncdDelay(200)
            Confirm({
              title: '提示',
              content: `确定将[${name}]关联到客户[${customer.customerName}]下?`,
              confirm: async () => {
                const params = {
                  ids: this.serviceVal,
                  customerId: customer.customerId
                }
                const { status, message } = await this.$http('customer/potentialCustomerBind', params)
                if (status) {
                  this.$Toast('关联成功')
                  uni.$emit('refreshCustomer', { tabIndex: 1 })
                  uni.navigateBack({ delta: 2 })
                } else {
                  this.$Toast(message, '关联失败')
                }
              }
            })
          }
        })
        this.$jumpTo({
          name: 'choose-customer',
          params: {
            model: 'single',
            hideTabs: 'potential',
            excludeCustomerId: [this.customerId],
            showTab: false,
            callback
          }
        })
      } else if (type === 'delete') {
        Confirm({
          title: '温馨提示',
          content: '确定删除潜客吗?',
          confirm: async () => {
            const { status, message } = await this.$http('customer/potentialCustomerDelete', {
              potentialCustomerIds: this.serviceVal
            })
            if (!status) {
              this.$Toast(message || '删除潜客失败')
            } else {
              this.$Toast('删除潜客成功')
              this.getList()
            }
          }
        })
      }
    },
    resetParams() {
      this.total = 0
      this.serviceNoList = []
    },
    async getList() {
      if (this.loading) {
        return
      }
      try {
        this.loading = true
        this.loadingStatus = 'loading'
        const res = await this.$http('customer/getListBound', { customerId: this.customerId })
        const { status, data, message } = res
        if (!status) {
          this.loadingStatus = this.serviceNoList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '客户列表获取失败')
          return
        }
        const list = data || []
        this.serviceNoList = list
        this.total = this.serviceNoList.length || 0
        this.loadingStatus = this.serviceNoList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
      } catch (error) {
        this.loadingStatus = this.serviceNoList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('客户列表获取', error)
      }
    },
    gotoPage(item) {
      this.$jumpTo({
        name: 'potential-info',
        params: {
          potentialCustomerId: item.id,
          ...item
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.customer__service-no {
  height: 100vh;
  overflow: hidden;

  .scroll-content {
    padding: 16rpx 12rpx;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    .service-list {
      display: flex;
      &-checkbox {
        width: 36rpx;
        padding-left: 10rpx;
        padding-top: 28rpx;
      }
      &-item {
        flex: 1;
      }
    }
  }
  .safe-ios {
    padding-bottom: constant(safe-area-inset-bottom); /* 兼容 iOS < 11.2 */
    padding-bottom: env(safe-area-inset-bottom); /* 兼容 iOS >= 11.2 */
  }
  .foot-fixed {
    padding: 20rpx 24rpx;
    position: fixed;
    width: calc(100% - 48rpx);
    bottom: 0;
    z-index: 99;
    .btn {
      padding: 14rpx 20rpx;
      border-radius: 40rpx;
      font-size: 24rpx;
      text-align: center;
      background: rgb(187, 187, 187);
      color: white;
    }
    .op-bg-main {
      padding: 14rpx 20rpx;
      border-radius: 40rpx;
      font-size: 24rpx;
      text-align: center;
      color: white;
      background: #4367ff;
    }
  }
}

.info-card-panel {
  position: relative;
  .info-card {
    background: linear-gradient(180deg, #d1deff 0%, #f3f6ff 43%, #ffffff 100%);
    border-top-left-radius: 24rpx;
    border-top-right-radius: 24rpx;
    border-bottom-left-radius: 12rpx;
    border-bottom-right-radius: 12rpx;
  }

  .wechat-color {
    color: #37b967;
  }
  .wxwork-color {
    color: #4477bc;
  }
  .other-color {
    color: #ff8846;
  }

  .head-picture {
    .head-picture-img {
      width: 120rpx;
      height: 120rpx;
      border-radius: 70rpx;
      border: 4rpx solid #ffffff;
    }
  }

  .base-info {
    width: 510rpx;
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
      font-size: 42rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #333333;
      line-height: 59rpx;
    }
  }
  .info-line {
    width: 100%;
    line-height: 33rpx;
    font-size: 24rpx;
    height: 33rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    word-break: break-all;
    .title {
      // width: 240rpx;
      font-weight: 600;
      color: #666666;
    }
  }
}
</style>
