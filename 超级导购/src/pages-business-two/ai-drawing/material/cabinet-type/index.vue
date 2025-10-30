<template>
  <view class="pages__guileituijian-case op-height-100 op-flex op-flex-column">
    <view class="guileituijian-case__content op-flex op-height-100">
      <view class="content-right op-flex-1 op-height-100 op-bg-fff">
        <scroll-view :scroll-top="scrollTop" scroll-y class="op-height-100">
          <template v-for="(item, index) in lv2List">
            <view class="category-box" :key="index">
              <view class="category-title" v-if="item.name">
                {{ item.name }}
              </view>
              <view class="category-list op-flex-xy-center op-flex-wrap op-flex-between">
                <view class="category-li" v-for="(cItem, cIndex) in item.children" :key="cIndex" @click="jumpToDetailList(item, cItem)">
                  <view class="op-flex-xy-center category-item">
                    <sl-image-custom
                      width="156rpx"
                      height="117rpx"
                      bgColor="transparent"
                      mode="aspectFit"
                      :src="cItem.coverImg"
                      radius="20rpx"
                    ></sl-image-custom>
                  </view>
                  <view class="name op-nowrap">{{ cItem.name }}</view>
                </view>
                <!-- 用来占位的 -->
                <template v-if="item.children && item.children.length">
                  <view class="category-li hide" v-for="otherItem in getFlexPerchLength(item.children.length, 3)" :key="otherItem"></view>
                </template>
              </view>
            </view>
          </template>
          <u-empty
            v-if="!loading && (!lv2List || !lv2List.length)"
            mode="list"
            text="暂无数据"
            icon="https://mtdsosscdn.oppein.com/empty/list.png"
          ></u-empty>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
import { getFlexPerchLength, handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
export default {
  data() {
    return {
      scrollListHeight: '100vh',
      DEFAULT_NO_DATA_IMAGE,
      snapshotJsonId: '887412087423930370',
      loading: true,
      topTabList: [],
      scrollTop: 0,
      tabIndex: 0,
      cupboardName: ''
    }
  },
  computed: {
    currentTabInfo() {
      return this.topTabList.length ? this.topTabList[this.tabIndex] : {}
    },
    lv2List() {
      let list = []
      if (this.currentTabInfo) {
        list = this.currentTabInfo?.children || []
        if (this.cupboardName) {
          list = list.filter((item) => item.name.includes(this.cupboardName))
        }
      }
      return list
    }
  },
  methods: {
    getFlexPerchLength,
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '30rpx'
      if (str && str.length > 5) {
        fontSize = '28rpx'
      }
      if (str && str.length > 6) {
        fontSize = '26rpx'
      }
      return fontSize
    },
    // 获取空间列表数据
    async init() {
      this.loading = true
      const { status, data, message } = await this.$http(
        'measuring/frontTree',
        {
          module: this.snapshotJsonId
        },
        { loading: '定制柜类加载中' }
      )
      this.loading = false
      if (!status) {
        this.$Toast(message || '定制柜类加载失败')
        return
      }

      // 处理数据结构 根据需求描述
      // 需要将四层的数据 1>2>3>4a, 1>2>3>4b 转成1>2>[...4a.children,...4b.children]
      const handleTreeData = (list = [], type = 'lv1', parentData) => {
        return list.reduce((prev, next) => {
          const _children = next?.children || []
          if (type === 'lv1') {
            if (_children.length) {
              prev.push({
                id: next.id,
                name: next.name,
                code: next.code,
                children: handleTreeData(_children, 'lv2')
              })
            }
          } else if (type === 'lv2') {
            if (_children.length) {
              prev.push({
                id: next.id,
                name: next.name,
                code: next.code,
                children: handleTreeData(_children, 'lv3')
              })
            }
          } else if (type === 'lv3') {
            prev.push(...handleTreeData(_children, 'lv4', next))
          } else if (type === 'lv4') {
            prev.push({
              id: next.id,
              name: next.name,
              code: next.code,
              parentCode: parentData.code,
              coverImg: handlePath(next?.coverImg?.ossKey || DEFAULT_NO_DATA_IMAGE, 720)
            })
          }
          return prev
        }, [])
      }
      this.topTabList = handleTreeData(data)
      this.tabIndex = this.topTabList.findIndex((item) => item.code === this.spaceCode)
    },
    jumpToDetailList(item, cItem) {
      this.$jumpTo({
        name: 'ai-drawing-material-group-case',
        params: {
          lv1Code: this.currentTabInfo.code,
          lv2Code: item.code,
          lv3Code: cItem.parentCode,
          lv4Code: cItem.code,
          lv4Id: cItem.id,
          type: 'cabinet',
          title: encodeURIComponent(`${this.currentTabInfo.name}-${item.name}-${cItem.name}`)
        }
      })
    },

    toDetail(item) {
      this.$jumpTo({
        name: 'ai-drawing-material-case-detail',
        params: {
          id: item.id
        }
      })
    },

    topTabChange(index) {
      this.tabIndex = index
      // scrollTop的值不变化 滚动组件不会滚动到顶 加个随机数就行了
      this.scrollTop = 0 + Math.random()
    }
  },
  async onLoad(query) {
    this.spaceCode = query?.spaceCode
    this.cupboardName = decodeURIComponent(query?.cupboardName)

    this.init()
  }
}
</script>

<style>
page {
  background: #f5f5f5;
}
</style>
<style lang="scss" scoped>
.pages__guileituijian-case {
  // height: 100vh;
  box-sizing: border-box;
  .guileituijian-case__content {
    min-height: 0;
    box-sizing: border-box;
    .content-left {
      width: 210rpx;
      .content-left-bg {
        background-color: #fff;
      }
      .content-left-item {
        font-size: 28rpx;
        font-weight: 400;
        color: #666;
        height: 100rpx;
        line-height: 100rpx;
        text-align: center;
        background-color: #f5f5f5;
        &.radius-right-top {
          border-top-right-radius: 16rpx;
        }
        &.radius-right-bottom {
          border-bottom-right-radius: 16rpx;
        }
        &.active {
          background-color: #fff;
          color: #4378ff;
          font-weight: 600;
          position: relative;
          .active-left-line {
            width: 8rpx;
            background-color: #4378ff;
            position: absolute;
            top: 0;
            bottom: 0;
            left: 0;
          }
        }
      }
    }
    .content-right {
      color: #333;
      padding: 0 36rpx 36rpx;
    }

    .category-box {
      .category-title {
        padding: 24rpx 20rpx 0 20rpx;
        font-size: 30rpx;
        font-family: PingFangSC-Medium, PingFang SC;
        font-weight: bold;
        color: #333333;
        line-height: 40rpx;
      }
      .category-list {
        padding: 0 12rpx;
        margin-top: 12rpx;
        .category-li {
          width: 33%;
          text-align: center;
          margin-bottom: 20rpx;
          &.hide {
            background-color: transparent;
          }
          .name {
            width: 156rpx;
            line-height: 42rpx;
            font-size: 24rpx;
            font-weight: 500;
            color: #666;
            text-align: center;
            margin: 16rpx auto 0;
          }
        }
        .category-item {
          width: 156rpx;
          height: 117rpx;
          margin: 0 auto;
          overflow: hidden;
          border-radius: 6rpx;
        }
      }
    }
  }
}
</style>
