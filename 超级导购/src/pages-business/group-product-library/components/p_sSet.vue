<template>
  <view>
    <div class="conditions-panel" id="statusView">
      <view class="condition op-flex op-flex-xy-center op-flex" :key="index" v-for="(item, index) in materialsTags">
        <view class="label">{{ item.name }}</view>
        <view class="scroll-view">
          <scroll-view style="width: 100%" :scroll-x="true">
            <view class="list op-flex">
              <view
                v-for="(child, childIndex) in item.tags"
                :key="childIndex"
                class="item-state item"
                :class="{ active: child.checked }"
                @click="handleTags(child)"
              >
                {{ child.name }}
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
    </div>
    <view class="process-materials">
      <view v-if="dataList.length">
        <view v-if="isMaterial">
          <view v-for="(item, index) in dataList" :key="index">
            <view :class="['material-name', index === 0 ? 'op-m-b-lg' : 'op-m-y-lg']">
              {{ item.Product02AttributeName }}
            </view>
            <view class="scroll-list">
              <Item
                v-for="(child, childIndex) in item.Products"
                :key="childIndex"
                class="scroll-list-item op-flex-self-stretch"
                :item="child"
                :isBigHome="false"
                :isRelated="true"
                :isOneChannel="uCCodes.split(',').length === 1"
                @onDetail="toDetail"
                @onHistory="toHistory"
              ></Item>
            </view>
          </view>
        </view>
        <view v-else class="scroll-list">
          <Item
            v-for="(item, index) in dataList"
            :key="index"
            class="scroll-list-item op-flex-self-stretch"
            :item="item"
            :isBigHome="false"
            :isRelated="true"
            @onDetail="toDetail"
            @onHistory="toHistory"
          ></Item>
        </view>
      </view>
      <view class="op-p-y-lg">
        <u-loadmore
          v-if="loading === '' || loading === 'loading' || (loading !== 'loading' && computedList.length)"
          :status="loading || ''"
          loading-text="努力加载中"
          nomore-text="我是有底线的"
          :loadmore-text="autoLoadList ? '轻轻上拉' : '为您的设备性能考虑不再自动加载更多'"
          bgColor="transparent"
        />
        <view v-else>
          <u-empty mode="list" text="暂时没有数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
        <view class="go-on-loadmore op-phone" v-if="!autoLoadList && loading === 'loadmore'" @click="reachBottom">继续加载</view>
        <view style="height: 100rpx" class="safe-padding-bottom"></view>
      </view>
    </view>
  </view>
</template>
<script>
import Item from './item'
import env from '@/utils/env'

import { stringify } from 'qs'
import { formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'

import { uniRequestPromise } from '@/utils/uniapi'

export default {
  components: { Item },
  props: {
    tabCode: {
      type: String,
      default: 'material'
    },
    uCCodes: {
      type: String,
      default: ''
    },
    paramId: {
      type: String,
      default: ''
    },
    stickyHeight: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      loading: '',
      dataList: [],
      total: 0,
      materialsTags: [
        {
          name: '状态',
          tags: [
            { code: '新品', name: '新品', checked: true },
            { code: '在售', name: '在售', checked: true },
            { code: '淘汰', name: '淘汰', checked: false }
          ]
        }
      ],
      params: {
        pageIndex: 1,
        pageSize: 20
      },
      scrollHeight: '70vh'
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    computedList() {
      if (this.isMaterial) {
        return this.dataList.reduce((acc, cur) => {
          return acc.concat(cur.Products)
        }, [])
      } else {
        return this.dataList
      }
    },
    isMaterial() {
      return this.tabCode === 'material'
    },
    autoLoadList() {
      return this.computedList.length < this.total
    },
    // 老板 集团人员看全部 不传hasPrice
    isBossOrGroupPerson() {
      return ['LaoBan'].includes(this.userInfo?.positionType) || this.userInfo?.orgId === '1'
    }
  },
  mounted() {
    this.getRelatedProduct()
    this.getScrollHeight()
  },
  methods: {
    toHistory(item) {
      const params = {
        uCCodes: this.uCCodes,
        productCode: item.ProductCode
      }
      this.$jumpTo({
        name: 'group-product-announcement-history',
        params
      })
    },
    handleTags(item) {
      item.checked = !item.checked
      this.getRelatedProduct()
    },
    async getRelatedProduct(pageIndex = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageIndex = pageIndex
      pageIndex === 1 && (this.dataList = [])
      // 状态
      let productStatuses = this.materialsTags[0].tags.filter((item) => item.checked).map((item) => item.code)
      // 如果没有选中状态，则默认查所有
      if (!productStatuses.length) {
        productStatuses = this.materialsTags[0].tags.map((item) => item.code)
      }
      if (productStatuses.includes('在售')) {
        productStatuses.push('拟淘汰')
      }
      const now = new Date()
      const params = {
        uCCodes: this.uCCodes.split(','),
        // 状态
        productStatuses: productStatuses.filter((item) => item !== '新品'),
        // 是否新增
        isNewProduct: productStatuses.includes('新品'),
        // 统计文件未读
        userName: this.userInfo?.account,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd'),
        ...this.params
      }
      if (this.isMaterial) {
        params.product04Oid = this.paramId
        params.isSet = false
      } else {
        params.subProductOid = this.paramId
      }
      // 老板 集团人员看全部 不传hasPrice
      !this.isBossOrGroupPerson && (params.hasPrice = false)
      const { Data, Succeed, Msg, TotalCount } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/${this.isMaterial ? 'GetProduct01ByProduct04' : 'GetProductSetBySubProduct'}?${stringify(params, {
          arrayFormat: 'repeat'
        })}`,
        method: 'get'
      })
      this.loading = 'success'
      if (!Succeed) {
        this.loading = 'error'
        this.$Toast(Msg || '列表获取失败')
        return
      }

      if (Data) {
        this.total = TotalCount
        const records = Data
        this.dataList = pageIndex === 1 ? records : this.dataList.concat(records)

        if (this.isMaterial) {
          // 目前总数
          const dataListLength = this.dataList.reduce((acc, cur) => acc + cur.Products.length, 0)
          this.loading = dataListLength < this.total ? 'loadmore' : 'nomore'
        } else {
          this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        }
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.computedList.length < this.total) {
        this.getRelatedProduct()
      }
    },
    toDetail(item) {
      const type = this.tabCode === 'set' ? 'set' : item.CategoryGroupType === '材料' ? 'materials' : 'technology'
      const params = {
        id: item.Oid,
        type,
        isBigHome: '0',
        isRelated: '1'
      }
      this.uCCodes && (params.uCCodes = this.uCCodes)
      this.$jumpTo({
        name: `group-product-${this.tabCode === 'set' ? 'set' : 'default'}Details`,
        params
      })
    },

    async getScrollHeight() {
      const statusViewEle = await this.$u.getRect('#statusView')
      this.scrollHeight = `calc(100vh - ${statusViewEle.height + this.stickyHeight + 10}px)`
    }
  }
}
</script>
<style lang="scss" scoped>
.conditions-panel {
  .condition {
    height: 120rpx;
  }
  .label {
    text-align: center;
    font-weight: 600;
    width: 80rpx;
    font-size: 26rpx;
    color: #333;
  }
  .scroll-view {
    width: calc(100% - 80rpx);
  }
  .list {
    padding: 0 12rpx;
  }
  .item {
    padding: 0 24rpx;
    text-align: center;
    height: 50rpx;
    line-height: 50rpx;
    font-size: 24rpx;
    color: #333;
    white-space: nowrap;
    margin-right: 26rpx;
    border-radius: 29rpx;
  }
  .item-default {
    &.active {
      background: #3278ff;
      color: #fff;
    }
  }
  .item-state {
    border: 2rpx solid #dadada;
    background: #fff;
    &.active {
      background: #f1f6ff;
      border: 2rpx solid #4378ff;
      color: #4378ff;
    }
  }
}
.material-name {
  font-size: 30rpx;
  color: #666666;
  font-weight: bold;
  padding: 0 10rpx;
}
.scroll-list {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  .scroll-list-item {
    width: 350rpx;
    margin-bottom: 10rpx;
  }
}
.process-materials {
  box-sizing: border-box;
}
</style>
