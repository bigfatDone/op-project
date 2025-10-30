<template>
  <view class="calling-card__more-data">
    <view class="more-data-container op-card op-m-t-lg">
      <view class="op-flex-xy-center op-flex-between">
        <u-tabs
          :list="tabsList"
          lineColor="#4367ff"
          :current="tabCurrent"
          @click="tabClick"
          :scrollable="true"
          :activeStyle="{
            color: '#4378FF',
            fontSzie: '32rpx',
            fontWeight: '500',
            transform: 'scale(1.05)'
          }"
          :inactiveStyle="{
            color: '#333333',
            fontSzie: '32rpx',
            fontWeight: '500'
          }"
          itemStyle="height: 80rpx;flex:1"
        ></u-tabs>
        <view class="add-data" @click="addData" v-if="!isPrevie">
          <sl-icon
            :label="tabCurrent === 0 ? '添加案例' : '添加话题'"
            labelPos="left"
            labelSize="26rpx"
            labelColor="#4378ff"
            space="4"
            name="xinzeng"
            color="#4378ff"
            size="14"
          ></sl-icon>
        </view>
      </view>
      <view class="info">
        <view class="op-flex-x-center op-flex-wrap op-flex-between" v-if="tabCurrent === 0">
          <view v-for="(item, index) in callingCardInfo.caseList" :key="index" style="width: calc(50% - 6rpx)">
            <CaseItem :item="item" source="relatedDetail">
              <view class="op-case-item-handle" v-if="!isPrevie">
                <view class="btn close" @click.stop="deleteCase(index, 'caseList')">移除</view>
                <view class="btn top" @click.stop="topCase(index, 'caseList')">置顶</view>
              </view>
            </CaseItem>
          </view>
        </view>
        <view class="op-flex-x-center op-flex-wrap op-flex-between" v-if="tabCurrent === 1">
          <view v-for="(item, index) in callingCardInfo.articleList" :key="index" style="width: calc(50% - 6rpx)">
            <CaseItem :item="item" source="relatedDetail">
              <view class="op-case-item-handle" v-if="!isPrevie">
                <view class="btn close" @click.stop="deleteCase(index, 'articleList')">移除</view>
                <view class="btn top" @click.stop="topCase(index, 'articleList')">置顶</view>
              </view>
            </CaseItem>
          </view>
        </view>

        <u-empty
          v-if="(tabCurrent === 0 && !callingCardInfo.caseList.length) || (tabCurrent === 1 && !callingCardInfo.articleList.length)"
          mode="list"
          text="暂时没有数据"
          icon="https://mtdsosscdn.oppein.com/empty/list.png"
        ></u-empty>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { DEFAULT_HEAD } from '@/utils/_var'
import env from '@/utils/env'

import CaseItem from '@/components/business/case-scroll-list/item.vue'

export default {
  components: { CaseItem },
  props: {
    value: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 是否预览
    isPrevie: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      callingCardInfo: null,
      ossUrl: env.ossUrl,
      // 展示类型
      tabsList: [
        { name: '甄选案例', code: 'CASE', callback: 'CALLING_CARD_CASE' },
        { name: '装修话题', code: 'MATERIAL', callback: 'CALLING_CARD_MATERIAL' }
      ],
      // tabs下标
      tabCurrent: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 已选案例ids
    caseIds() {
      if (!this.callingCardInfo?.caseList) {
        return []
      }
      return this.callingCardInfo?.caseList.reduce((prev, next) => {
        prev.push(next.id)
        return prev
      }, [])
    },
    // 已选素材ids
    articleIds() {
      if (!this.callingCardInfo?.articleList) {
        return []
      }
      return this.callingCardInfo?.articleList.reduce((prev, next) => {
        prev.push(next.id)
        return prev
      }, [])
    }
  },
  watch: {
    value: {
      deep: true,
      handler(val) {
        this.callingCardInfo = val
      }
    },
    callingCardInfo: {
      deep: true,
      handler(val) {
        this.$emit('input', val)
      }
    }
  },
  created() {
    this.callingCardInfo = this.value
  },
  methods: {
    // tab切换
    async tabClick({ index }) {
      this.tabCurrent = index
    },
    async addData() {
      const status = await this.$parent.setBizcard()
      if (!status) {
        return false
      }
      const tabData = this.tabsList[this.tabCurrent]
      if (tabData.code === 'CASE') {
        this.$storage.setItem('CALLING_CARD_CASEIDS', this.caseIds)
        this.$jumpTo({
          name: 'calling-card-case-choose',
          params: {
            callback: tabData.callback
          }
        })
      } else if (tabData.code === 'MATERIAL') {
        this.$storage.setItem('CALLING_CARD_MATERIALIDS', this.articleIds)
        this.$jumpTo({
          name: 'calling-card-material-choose',
          params: {
            callback: tabData.callback
          }
        })
      }
    },
    async deleteCase(index, type) {
      const item = this.callingCardInfo[type][index]
      const { status } = await this.$http('callingCard/removeBizcardRelation', { bizIds: [item.id] })
      if (status) {
        this.callingCardInfo[type].splice(index, 1)
        uni.$emit('CALLING_CARD_SAVED')
      } else {
        this.$Toast('操作失败')
      }
    },
    async topCase(index, type) {
      if (index !== 0) {
        const item = this.callingCardInfo[type][index]
        const { status } = await this.$http('callingCard/sortBizcardRelation', {
          bizId: item.id,
          sort: 1
        })
        if (status) {
          this.callingCardInfo[type].unshift(this.callingCardInfo[type].splice(index, 1)[0])
          uni.showModal({
            title: '温馨提示',
            content: '置顶成功！',
            confirmText: '确认',
            showCancel: false,
            success: (res) => {
              if (res) {
                return
              }
            }
          })
        } else {
          this.$Toast('操作失败')
        }
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.calling-card__more-data {
  padding-bottom: 150rpx;
  .more-data {
    &-container {
      .info {
        font-size: 26rpx;
        font-weight: 400;
        color: #666666;
        line-height: 37rpx;
        margin-top: 24rpx;
      }
      .add-data {
        font-size: 25rpx;
        font-weight: 400;
        color: #4378ff;
      }
    }
  }
}
.op-case-item-handle {
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-top: 12rpx;
  .btn {
    padding: 8rpx 40rpx;
    border-radius: 30rpx;
    font-size: 24rpx;
    font-weight: 400;
  }
  .close {
    background: #f8f0f4;
    color: #b76c6d;
  }
  .top {
    background: #eaeffb;
    color: #5375cd;
  }
}
</style>
