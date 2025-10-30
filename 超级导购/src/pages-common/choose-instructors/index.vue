<template>
  <view>
    <sl-search v-model="searchStr" placeholder="请输入点将师工号" @onSearch="getListSearch"></sl-search>
    <sl-scroll-list ref="opScrollView" :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading">
      <view slot="content">
        <view class="option-list" v-if="!single">
          <checkbox-group @change="checkboxChange">
            <view class="option-list-item" v-for="(item, index) in dataList" :key="index">
              <label class="option-list-item-label">
                <checkbox color="#4378ff" :value="item.instId"></checkbox>
                <view class="option-list-item-content">
                  <view class="content-top">
                    <view class="content-top-name">
                      {{ item.djsName }}
                      <text class="content-top-account">({{ item.djsAccount }})</text>
                    </view>
                    <view class="content-top-project">{{ item.projectName }}</view>
                  </view>
                  <view class="content-bottom" v-if="item.predictStartTime || item.predictEndTime">
                    {{ item.predictStartTime ? $u.timeFormat(item.predictStartTime, 'yyyy-mm-dd hh:MM:ss') : '' }} -
                    {{ item.predictEndTime ? $u.timeFormat(item.predictEndTime, 'yyyy-mm-dd hh:MM:ss') : '' }}
                  </view>
                </view>
              </label>
            </view>
          </checkbox-group>
        </view>
        <view class="option-list" v-else>
          <radio-group @change="radioChange">
            <view class="option-list-item" v-for="(item, index) in dataList" :key="index">
              <label class="option-list-item-label">
                <radio color="#4378ff" :value="item.instId"></radio>
                <view class="option-list-item-content">
                  <view class="content-top">
                    <view class="content-top-name">
                      {{ item.djsName }}
                      <text class="content-top-account">({{ item.djsAccount }})</text>
                    </view>
                    <view class="content-top-project">{{ item.projectName }}</view>
                  </view>
                  <view class="content-bottom" v-if="item.djactualStartTime || item.djactualEndTime">
                    {{ item.djactualStartTime ? $u.timeFormat(item.djactualStartTime, 'yyyy-mm-dd hh:MM:ss') : '' }} -
                    {{ item.djactualEndTime ? $u.timeFormat(item.djactualEndTime, 'yyyy-mm-dd hh:MM:ss') : '' }}
                  </view>
                </view>
              </label>
            </view>
          </radio-group>
        </view>
        <view class="safe-padding-bottom" style="height: 100px"></view>
      </view>
    </sl-scroll-list>
    <div class="fixed-footer safe-padding-bottom">
      <view class="fixed-footer-box">
        <u-button type="error" @click="handleCancel" customStyle="width: 47%;">取消</u-button>
        <u-button type="primary" @click="handleSubmit" customStyle="width: 47%;">
          确定
          <span v-if="!single">({{ checkedData.length }})</span>
        </u-button>
      </view>
    </div>
  </view>
</template>
<script>
import { Toast } from '@/utils/dialog'
import { mapGetters } from 'vuex'
export default {
  data() {
    return {
      loading: '',
      orgId: '',
      searchStr: '',
      dataList: [],
      total: 0,
      checkedData: [],
      checkedSingle: '',
      callback: '',
      // 是否单选
      single: false,
      params: {
        page: 1,
        pageSize: 15,
        orgNo: '',
        orgName: '',
        djsAccount: '',
        djType: 'TGZCDJ',
        belongClassifyType: 'OP-ZYSYB'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    checkboxChange({ detail: { value } }) {
      this.checkedData = value
    },
    radioChange({ detail: { value } }) {
      this.checkedSingle = value
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        let pageNo = 0
        pageNo = this.params.page + 1
        this.getList(pageNo)
      }
    },
    getListSearch(txt) {
      this.searchStr = txt
      this.params.djsAccount = this.searchStr
      this.getList()
    },
    async getList(pageNo = 1) {
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.orgNo = this.userInfo?.orgNo
      this.params.page = pageNo
      const { status, data } = await this.$http('customer/djBaseInfoQuery', this.params)
      if (!status) {
        this.loading = 'error'
        return false
      }
      const list = data.rows || []
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total || 0
      this.loading = 'success'
    },
    handleCancel() {
      this.$back()
    },
    handleSubmit() {
      if (this.single) {
        this.checkedData = [this.checkedSingle]
      }
      if (!this.checkedData.length) {
        return Toast('请选择点将')
      }
      const checkedData = this.dataList.filter((x) => this.checkedData.includes(x.instId))
      uni.$emit(this.callback, checkedData)
      this.$back()
    }
  },
  onLoad({ callback, single }) {
    this.single = !!single
    if (callback) {
      this.callback = callback
    }
    this.getList()
    this.$refs.opScrollView.initScroll()
  }
}
</script>

<style lang="scss" scoped>
.option-list {
  background: #fff;
  padding: 0 24rpx;
  .option-list-item {
    padding: 24rpx;
    .option-list-item-label {
      display: flex;
      align-items: center;
      .option-list-item-content {
        width: 100%;
        box-sizing: border-box;
        padding-left: 24rpx;
        .content-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 28rpx;
          font-weight: 600;
          .content-top-name {
            width: 250rpx;
          }
          .content-top-account {
            color: #666;
            font-size: 24rpx;
          }
          .content-top-project {
            text-align: right;
            width: 330rpx;
            white-space: nowrap;
            word-break: keep-all;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
        .content-bottom {
          margin-top: 10rpx;
          font-size: 24rpx;
          color: #666;
        }
      }
    }
  }
}
.fixed-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
  .fixed-footer-box {
    padding: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
