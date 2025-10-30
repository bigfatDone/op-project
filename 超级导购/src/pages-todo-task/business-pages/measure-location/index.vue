<template>
  <view class="op-measure-location-content">
    <!-- 滚动列表组件 -->
    <sl-scroll-list
      :list="dataList"
      :total="total"
      @reachBottom="reachBottom"
      :loading="loading"
      class="op-measure-location-scroll op-p-t-20"
      ref="opScrollList"
    >
      <view slot="head">
        <sl-navbar :showSearchBtn="false"></sl-navbar>
        <view class="op-p-x-20 op-m-b-20">
          <view class="op-p-y-20 op-flex op-flex-between op-flex-y-center">
            <view class="title">打卡时间</view>
            <view class="content" @click="measureSignDtShow = true">
              <view v-if="!params.measureSignBeginDt && !params.measureSignEndDt">
                <u-text text="请选择打卡时间" color="#666666" :size="14"></u-text>
              </view>
              <view v-else>
                <u-text :text="timeStr" color="#666666" :size="14"></u-text>
              </view>
            </view>
            <view>
              <view class="op-flex">
                <view class="op-p-r-10">
                  <u-button type="primary" size="small" :throttle-time="0" @click="clearMeasureDt">清除</u-button>
                </view>
                <u-button type="primary" size="small" class="op_margin_left1" :throttle-time="0" @click="handleInfo('create')">
                  新增
                </u-button>
              </view>
            </view>
          </view>
          <u-line class="line" color="#999999" />
        </view>
      </view>
      <view v-if="dataList.length" slot="content">
        <view v-for="(item, index) in dataList" :key="index" class="op-measure-location-list">
          <view class="info" v-for="info in infoList" :key="info.key">
            <view class="label">
              <u-text :text="info.label" color="#666666" :size="14"></u-text>
            </view>
            <view class="op-flex-1">
              <u-text
                color="#333"
                :size="14"
                :text="item[info.key] ? $u.timeFormat(item[info.key], 'yyyy-mm-dd hh:MM:ss') : ''"
                v-if="info.type === 'time'"
              ></u-text>
              <u-text color="#333" :size="14" :text="item[info.key] || ''" v-else></u-text>
              <!-- <view class="value" v-text="item.measureSignAddress"></view> -->
            </view>
          </view>

          <view class="foot op-m-t-20">
            <u-line class="line" />
            <view class="foot-btn-list op-p-t-20">
              <view class="op-p-r-10 foot-btn-item">
                <u-button type="primary" size="mini" :throttle-time="0" @click="handleInfo('detail', item)">查看</u-button>
              </view>
              <view class="op-p-r-10 foot-btn-item">
                <u-button type="primary" size="mini" :throttle-time="0" @click="handleInfo('edit', item)">编辑</u-button>
              </view>
              <view class="op-p-r-10 foot-btn-item">
                <u-button type="primary" size="mini" :throttle-time="0" @click="handleDelete(item)">删除</u-button>
              </view>
              <view class="op-p-r-10 foot-btn-item">
                <u-button type="primary" size="mini" :throttle-time="0" @click="binding(item)">绑定</u-button>
              </view>
              <view class="foot-btn-item">
                <u-button type="primary" size="mini" :throttle-time="0" @click="unbundling(item)">解绑</u-button>
              </view>
            </view>
          </view>
        </view>
      </view>
    </sl-scroll-list>
    <u-calendar
      :show="measureSignDtShow"
      :minDate="minDate"
      :maxDate="maxDate"
      mode="range"
      @confirm="calendarChange"
      @close="measureSignDtShow = false"
      :monthNum="36"
      :allowSameDay="true"
    ></u-calendar>

    <!-- 模态窗口 -->
    <sl-modal ref="opModalRef">
      <view slot="content">
        <u-text color="#606266" :text="modalContent" :bold="true" align="center"></u-text>
      </view>
    </sl-modal>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
export default {
  components: {},
  data() {
    return {
      measureSignDtShow: false,
      params: {
        measureSignBeginDt: '', // 量尺签到时间
        measureSignEndDt: '', // 量尺签到时间
        id: '',
        orderId: '',
        pageNo: 0,
        rowsize: 10
      },
      dataList: [{ id: 1 }],
      total: 0,
      loading: '',
      infoList: [
        { label: '量尺定位：', key: 'measureSignAddress' },
        { label: '备注：', key: 'remark' },
        { label: '打卡人：', key: 'creator' },
        { label: '打卡时间：', key: 'measureSignDt', type: 'time' }
      ],
      modalContent: '',
      timeStr: ''
    }
  },
  computed: {
    ...mapGetters(['systemInfo']),
    minDate: () => {
      return '2021-01-01'
    },
    maxDate: () => {
      const d = new Date()
      const year = d.getFullYear()
      let month = d.getMonth() + 1
      month = month < 10 ? `0${month}` : month
      const date = d.getDate()
      return `${year}-${month}-${date}`
    }
  },
  mounted() {
    // 刷新回调
    uni.$on('measurelistRefresh', () => {
      this.getDataList()
    })
    this.$nextTick(() => {
      if (this.$refs.opScrollList) {
        if (this.systemInfo.uniPlatform === 'mp-weixin') {
          if (this.systemInfo.windowHeight / 100 > 7.3) {
            this.$refs.opScrollList.scrollListHeight = '93vh'
          } else {
            this.$refs.opScrollList.scrollListHeight = '92vh'
          }
        }
      }
    })
  },
  methods: {
    // 清空日期搜索
    clearMeasureDt() {
      this.params.measureSignBeginDt = ''
      this.params.measureSignEndDt = ''
      this.getDataList()
    },
    handleInfo(type, item) {
      this.$jumpTo({
        name: 'measure-location-create',
        params: { type, measureId: item?.id || '' }
      })
    },
    // 输入框搜索 change
    calendarChange(data) {
      this.params.measureSignBeginDt = new Date(data[0]).getTime()
      this.params.measureSignEndDt = new Date(data[1]).getTime()
      this.timeStr =
        this.$u.timeFormat(this.params.measureSignBeginDt, 'yyyy-mm-dd') +
        '~' +
        this.$u.timeFormat(this.params.measureSignEndDt, 'yyyy-mm-dd')
      this.measureSignDtShow = false
      this.getDataList()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 获取报备项目列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      // 结束时间加24小时
      params.measureSignEndDt && (params.measureSignEndDt += 24 * 60 * 60 * 1000)
      try {
        this.isFirstLoading = true
        const { status, message, data } = await this.$http('todoTask/selectMeasurePage', params, { loading: '获取数据中...' })
        if (status) {
          this.loading = 'success'
          const list = data.records || []
          this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
          this.total = data.total
        } else {
          this.loading = 'error'
          uni.showToast({ title: message || '列表获取失败', icon: 'none' })
        }
      } catch (error) {
        uni.showToast({ title: '列表获取失败', icon: 'none' })
      }
    },
    // 删除
    async handleDelete(item) {
      const modalConfig = {
        show: true,
        title: '删除量尺打卡',
        asyncClose: true,
        content: '当前定位绑定了服务单，确认删除后将自动解绑',
        confirm: async () => {
          const { status, message } = await this.$http('todoTask/deleteMeasure', { id: item.id })

          if (status) {
            // this.$refs.opModalRef.clearLoading()
            this.$refs.opModalRef.close()
            this.getDataList()
            uni.showToast({ title: '删除成功', icon: 'none' })
          } else {
            this.loading = 'error'
            uni.showToast({ title: message || '删除失败', icon: 'none' })
          }
        }
      }
      const { valid, message } = await this.getDataInfo(item.id)
      if (valid) {
        modalConfig.content = message
        this.modalContent = message
        this.$refs.opModalRef.init(modalConfig)
      } else {
        uni.showToast({ title: message, icon: 'none' })
      }
    },
    // 获取量尺打卡详情数据
    async getDataInfo(measureId) {
      const params = {
        id: measureId,
        orderId: ''
      }
      uni.showLoading({ title: '数据加载中..' })
      const { status, data } = await this.$http('todoTask/selectMeasureInfo', params)
      if (status && (data.relationOrderList || []).length) {
        uni.hideLoading()
        return Promise.resolve({
          valid: true,
          message: '当前定位绑定了服务单，确认删除后将自动解绑'
        })
      } else {
        uni.hideLoading()
        return Promise.resolve({
          valid: true,
          message: '确认删除?'
        })
      }
    },
    // 绑定
    binding(item) {
      const { id: measureId } = item
      this.$jumpTo({
        name: 'measure-location-service',
        params: { id: measureId }
      })
    },
    // 解绑
    unbundling(item) {
      this.modalContent = '是否确认解绑'
      const modalConfig = {
        show: true,
        title: '解绑',
        content: '是否确认解绑',
        asyncClose: true,
        confirm: async () => {
          const { status, message } = await this.$http('todoTask/deleteMeasureRelation', { measureId: item.id })
          console.log(status, message)
          if (status) {
            // this.$refs.opModalRef.clearLoading()
            this.$refs.opModalRef.close()
            this.getDataList()
            uni.showToast({ title: '解绑成功', icon: 'none' })
          } else {
            this.loading = 'error'
            uni.showToast({ title: message || '解绑失败', icon: 'none' })
          }
        }
      }
      this.$refs.opModalRef.init(modalConfig)
    }
  },
  onLoad() {
    this.getDataList()
  },
  onUnload() {}
}
</script>

<style lang="scss" scoped>
.op-measure-location-list {
  margin: 0 20rpx 20rpx;
  box-sizing: border-box;
  padding: 20rpx 30rpx;
  background-color: #ffffff;
  box-shadow: 0rpx 6rpx 12rpx 0rpx rgba(0, 0, 0, 0.1);
  border-radius: 12rpx;
  overflow: hidden;
  .info {
    display: flex;
    .label {
      width: 180rpx;
    }
  }
}
.foot {
  &-btn-list {
    text-align: right;
    .foot-btn-item {
      display: inline-block;
    }
  }
}
</style>
