<template>
  <view>
    <view class="mcs-article-item" :style="itemStyle" :class="[type, { selected }]" v-if="item">
      <view class="u-flex" @click="handleToDetail(item)">
        <view class="mcs-article-item-head op-flex-1">
          <view class="mcs-article-item-image">
            <view v-if="item.selectMode" class="my-checkbox" :style="{ background: selected ? '#4378ff' : '#00000080' }">
              <u-icon name="checkbox-mark" color="#fff" v-if="selected"></u-icon>
            </view>
            <!-- 子项展示封面图 -->
            <sl-image-custom
              v-if="!isError && coverImageUrl"
              width="100%"
              :height="coverImageHeight"
              :mode="coverImageMode"
              :src="coverImageUrl"
              @error="onErrorHandler"
            ></sl-image-custom>
            <!-- 封面图不存在的兼容处理 -->
            <view v-else style="width: 100%">
              <u-icon :name="noPicture" width="100%" height="260rpx"></u-icon>
            </view>
            <!-- 浏览量 -->
            <view class="mcs-article-item-eye" v-if="isEye">
              <sl-icon
                :label="handleCount(viewNum)"
                labelPos="right"
                labelSize="20rpx"
                labelColor="#fff"
                name="liulan1"
                color="#fff"
                size="9"
              ></sl-icon>
            </view>
          </view>
          <!-- 子项展示标题 -->
          <view class="mcs-article-item-info" op-collect-id="mcs-article-detail">
            <!--eslint-disable vue/no-v-text-v-html-on-component-->
            <view
              class="mcs-article-item-info-name"
              :class="{ 'op-nowrap': titleIsWrap }"
              @longpress="$copyText(item.title, '名称')"
              v-html="
                getTextHilightToKeywords(item.title, tokenizerWords, {
                  activeStyle: {
                    fontSize: '24rpx',
                    color: '#000'
                  },
                  inactiveStyle: {
                    fontSize: '24rpx',
                    color: '#4367ff'
                  }
                })
              "
            ></view>
            <!-- 子项底部展示区：收藏数、点赞数 -->
            <view class="op-flex-x op-flex-between op-m-t-sm" v-if="isShowFooterMenu">
              <!-- 收藏数 -->
              <view class="mcs-article-item-footer-menu">
                <sl-icon
                  :label="handleCount(item.collectNum)"
                  labelSize="26rpx"
                  labelColor="#999"
                  name="shoucang1"
                  color="#999"
                  size="15"
                ></sl-icon>
              </view>
              <!-- 点赞数 -->
              <view class="mcs-article-item-footer-menu">
                <u-icon
                  :label="handleCount(item.praiseNum)"
                  labelPos="right"
                  labelSize="26rpx"
                  labelColor="#999"
                  name="thumb-up"
                  color="#999"
                  size="15"
                ></u-icon>
              </view>
            </view>
          </view>
        </view>
        <slot></slot>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath, btnCollector, handleCount, getTextHilightToKeywords } from '@/utils/tools'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { Confirm } from '@/utils/dialog'
import { toLoginPage } from '@/utils/uniapi.js'
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`
const noPicture = `${imageOssPath}/common/no-picture.png`
export default {
  props: {
    // 子项数据
    item: {
      type: Object,
      default: null
    },
    // 样式
    itemStyle: {
      type: String,
      default: null
    },
    // 标题是否换行
    titleIsWrap: {
      type: Boolean,
      default: false
    },
    // 是否显示浏览量
    isEye: {
      type: Boolean,
      default: false
    },
    // 封面图模式
    coverImageMode: {
      type: String,
      default: 'widthFix'
    },
    // 封面图高度
    coverImageHeight: {
      type: String,
      default: ''
    },
    // 是否显示底部菜单
    isShowFooterMenu: {
      type: Boolean,
      default: true
    },
    // 分词
    tokenizerWords: {
      type: Array,
      default: () => []
    },
    type: {
      type: String,
      default: ''
    },
    // 埋点类型
    biType: {
      type: String,
      default: ''
    },
    // 营销线标识
    marketClassify: {
      type: String,
      default: ''
    },
    // 从哪里引入的案例组件
    // 案例详情中的猜你喜欢非瀑布流布局
    // 兼容在案例详情中展示猜你喜欢的处理
    source: {
      type: String,
      default: ''
    },
    // 图片分辨率
    process: {
      type: [String, Number],
      default: '720'
    },
    // 是否选中
    selected: {
      type: Boolean,
      default: false
    },
    // 自定义点击事件
    customClick: {
      type: Function,
      default: null
    },
    // 跳转类型
    // page-720：720全景跳转
    jumpType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      isError: false,
      noPicture,
      viewNum: 0
    }
  },
  computed: {
    // 封面图
    coverImageUrl() {
      const item = this.item || {}
      const coverImage = item?.url || item?.coverImg || item?.image
      if (!coverImage) {
        return ''
      }
      let pro = false
      if (['mtds_cms_old', 'mtds_design_case', 'mtds_commodity'].includes(this.item?.raw?.createFlag)) {
        pro = true
      }
      return handlePath(coverImage, this.process, pro)
    }
  },
  mounted() {
    this.viewNum = this.item?.viewNum || 0
  },
  methods: {
    handleCount,
    getTextHilightToKeywords,
    handlePath,
    // 跳转文章详情
    handleToDetail(item) {
      // 自定义点击事件
      if (this.customClick) {
        this.customClick(item)
        return
      }
      // 选中事件
      if (item.selectMode) {
        this.$emit('select', item)
        return
      }
      // 埋点名称
      const collectName = `sale-tool-article-item-${this.item.businessType}`
      // btnCollector(`sale-tool-${this.item.isDetail ? 'detail' : 'list'}-click`)
      btnCollector(collectName)

      // 未登录提示
      if (!this.$storage.getItem(ACCESS_TOKEN)) {
        Confirm({
          content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
          confirmText: '前往登录',
          cancelText: '暂不登录',
          confirm: async () => {
            try {
              toLoginPage(true)
            } catch (error) {
              console.error('handleToDetail', error)
            }
          }
        })
        return
      }

      // 720全景跳转
      if (this.jumpType === 'page-720') {
        if (!item.fullViewUrl) {
          return this.$Toast(`暂未配置720链接，无法跳转。`)
        }
        this.$jumpTo({
          name: 'h5',
          params: { page: encodeURIComponent(item.fullViewUrl), title: '720全景' }
        })
        return
      }

      // 浏览量+1
      this.viewNum += 1

      const params = {
        businessType: item.businessType || item.type,
        marketClassify: this.marketClassify || item.marketClassify,
        articleId: item.createDataSource || item.id,
        categoryId: item.categoryId,
        title: item.name || item.title || '详情',
        biType: this.biType || this.item.biType || ''
      }

      // 跳转到统一文章详情
      this.$jumpTo({
        name: 'mcs-article-detail',
        params: params
      })
    },
    // 图片加载失败
    onErrorHandler() {
      this.isError = true
    }
  }
}
</script>
<style lang="scss" scoped>
.mcs-article-item {
  position: relative;
  overflow: hidden;
  margin-bottom: 24rpx;
  background-color: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  &.selected {
    border: 1px solid #4378ff;
  }
  .mcs-article-item-head {
    border-radius: 8rpx;
    overflow: hidden;
  }
  .mcs-article-item-image {
    font-size: 0;
    position: relative;
  }
  .mcs-article-item-eye {
    padding: 10rpx 18rpx;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 20px;
    position: absolute;
    bottom: 16rpx;
    right: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .mcs-article-item-info {
    padding: 16rpx 12rpx;
    background-color: #fff;
    position: relative;
    &-name {
      word-break: break-word;
      font-size: 24rpx;
      font-weight: 400;
      line-height: 40rpx;
      color: #000000;
    }
  }
  .mcs-article-item-footer {
    display: flex;
    margin-top: 28rpx;
    /deep/ .u-icon {
      margin-right: 6rpx;
    }
    &-menu {
      font-size: 24rpx;
      color: #333333;
      white-space: nowrap;
      /deep/ .u-icon {
        color: #444444;
        font-size: 24rpx;
        margin-right: 10rpx;
      }
    }
  }
}

.my-checkbox {
  position: absolute;
  left: 10rpx;
  bottom: 10rpx;
  z-index: 10;
  width: 60rpx;
  height: 60rpx;
  border-radius: 34rpx;
  border: 1rpx solid #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
