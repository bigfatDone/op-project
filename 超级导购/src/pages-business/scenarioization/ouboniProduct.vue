<template>
  <scroll-view scroll-y class="op-height-100">
    <view class="op-bg-fff op-p-x-lg op-p-t-base">
      <u-scroll-list :indicator="false">
        <view
          class="market-curLv4Info-menu-item"
          v-for="(item, index) in lv4List"
          :key="item.id"
          :class="{ active: index === lv4Checked }"
          @click="onLv4Select(item, index)"
        >
          {{ item.name }}
        </view>
      </u-scroll-list>
    </view>
    <view>
      <view v-if="lv5List.length">
        <view v-for="item in lv5List" :key="item.name" class="category-box">
          <view class="category-title" v-if="item.name && item.name !== '-'">{{ item.name }}</view>
          <view v-if="item.children && item.children.length > 0" class="category-list op-flex-xy-center op-flex-wrap op-flex-start">
            <view class="category-li" v-for="items in item.children" :key="items.id" @click="onGotoDetail(items, item.name)">
              <view class="op-flex-xy-center category-item">
                <sl-image-custom
                  width="156rpx"
                  height="156rpx"
                  mode="aspectFit"
                  :src="handlePath(items.url || items.picture, 720)"
                  radius="6rpx"
                ></sl-image-custom>
              </view>
              <view class="name op-nowrap">{{ items.name }}</view>
            </view>
          </view>
          <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png" />
        </view>
      </view>
      <view v-else-if="lv4List.length">
        <view v-for="item in lv4List" :key="item.name" class="category-box">
          <view class="category-title" v-if="item.name && item.name !== '-'">{{ item.name }}</view>
          <view v-if="item.children && item.children.length > 0" class="category-list op-flex-xy-center op-flex-wrap op-flex-start">
            <view class="category-li" v-for="items in item.children" :key="items.id" @click="onGotoDetail(items, item.name)">
              <view class="op-flex-xy-center category-item">
                <sl-image-custom
                  width="156rpx"
                  height="156rpx"
                  mode="aspectFit"
                  :src="handlePath(items.url || items.picture, 720)"
                  radius="6rpx"
                ></sl-image-custom>
              </view>
              <view class="name op-nowrap">{{ items.name }}</view>
            </view>
          </view>
          <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png" />
        </view>
      </view>
      <!-- <template v-if="isGridLayout">
        <template v-if="gridData.length > 0">
          <view v-for="item in gridData" :key="item.name" class="category-box">
            <view class="category-title" v-if="item.name">
              {{ item.name }}
            </view>
            <view v-if="item.children && item.children.length > 0" class="category-list op-flex-xy-center op-flex-wrap op-flex-start">
              <view class="category-li" v-for="items in item.children" :key="items.id" @click="onGotoDetail(items, item.name)">
                <view class="op-flex-xy-center category-item">
                  <sl-image-custom
                    width="156rpx"
                    height="156rpx"
                    mode="aspectFit"
                    :src="handlePath(items.url || items.picture, 720)"
                    radius="6rpx"
                  ></sl-image-custom>
                </view>
                <view class="name op-nowrap">{{ items.name }}</view>
              </view>
            </view>
            <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png" />
          </view>
        </template>
        <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png" />
      </template>
      <template v-else-if="isGridLayoutByCategory">
        <template v-if="gridData.length > 0">
          <view v-for="item in gridData" :key="item.id" class="category-box">
            <view class="category-title" v-if="item.name && item.name !== '-'">
              {{ item.name }}
            </view>
            <view v-if="item.children && item.children.length > 0" class="category-list op-flex-xy-center op-flex-wrap op-flex-start">
              <view class="category-li" v-for="items in item.children" :key="items.id" @click="onGotoList(items, item.name)">
                <view class="op-flex-xy-center category-item">
                  <sl-image-custom
                    width="156rpx"
                    height="156rpx"
                    mode="aspectFit"
                    :src="handlePath(items.url || items.picture, 720)"
                    radius="6rpx"
                  ></sl-image-custom>
                </view>
                <view class="name op-nowrap">{{ items.name }}</view>
              </view>
            </view>
            <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png" />
          </view>
        </template>
        <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png" />
      </template> -->
      <template v-else>
        <template v-if="article.length > 0">
          <view v-for="item in article" :key="item.id" class="article" @click="onGotoDetail(item, '')">
            <view class="cover">
              <sl-image-custom width="100%" height="100%" mode="aspectFill" :src="handlePath(item.url || item.picture, 720)" />
            </view>
            <view class="name">{{ item.name }}</view>
          </view>
        </template>
        <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png" />
      </template>
    </view>
  </scroll-view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

export default {
  props: {
    lv4List: {
      type: Array,
      default: () => []
    },
    activeMenu: {
      type: Object,
      default: () => ({})
    },
    currentBrandName: {
      type: String,
      default: ''
    },
    currentLv2Name: {
      type: String,
      default: ''
    },
    currentLeftName: {
      type: String,
      default: ''
    }
  },

  data() {
    return {
      lv4Checked: 0,
      article: [],
      gridData: []
    }
  },

  computed: {
    curLv4Info() {
      return this.lv4List?.[this.lv4Checked] || {}
    },
    lv5List() {
      console.log('this.lv4List', this.$deepClone(this.lv4List))
      console.log('this.curLv4Info?.children', this.$deepClone(this.curLv4Info?.children))
      return this.curLv4Info?.children || []
    },
    isGridLayout() {
      return ['木门', '钛镁合金门', '入户门', '五金配件'].includes(this.activeMenu.name)
    },
    isGridLayoutByCategory() {
      return ['家配', '电器'].includes(this.activeMenu.name)
    }
  },

  watch: {
    lv4List() {
      this.lv4Checked = 0
      this.initContent(this.curLv4Info)
    }
  },

  mounted() {
    this.initContent(this.curLv4Info)
  },

  methods: {
    handlePath(path, size = 512, pro = true) {
      return handlePath(path || DEFAULT_NO_DATA_IMAGE, size, pro)
    },

    // 初始化右边内容，判断布局方式
    async initContent(curLv4Info) {
      if (!curLv4Info) {
        this.gridData = []
        return
      }

      if (this.isGridLayout) {
        if (!curLv4Info.children || curLv4Info.children.length === 0) {
          this.gridData = []
          return
        }
        this.gridData = await Promise.all(
          curLv4Info.children.map(async (item) => {
            return {
              name: item.name,
              children: await this.getArticle(item.id)
            }
          })
        )
        return
      }

      if (this.isGridLayoutByCategory) {
        if (!curLv4Info.children || curLv4Info.children.length === 0) {
          return
        }
        this.gridData = curLv4Info.children
        return
      }

      this.article = await this.getArticle(curLv4Info.id)
    },

    // 选择第四级目录
    onLv4Select(item, index) {
      this.initContent(item)
      this.lv4Checked = index
    },

    // 获取文章列表
    async getArticle(categoryId) {
      if (!categoryId) {
        return []
      }

      const pageNo = 1

      const params = {
        categoryId,
        desc: true,
        keyWord: '',
        orderBy: '',
        pageNo,
        pageSize: 200,
        tags: []
      }

      const { status, data, message } = await this.$http('material/materialArticlePage', params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })

      if (!status) {
        this.$Toast(message || '数据获取失败')
        return []
      }

      return data?.records || []
    },

    onGotoDetail(item, parentName = '') {
      this.$jumpTo({
        name: 'material-good-things-detail',
        params: {
          businessType: item.businessType,
          articleId: item.id,
          categoryId: item.categoryId,
          marketClassify: 'ouboni',
          catalogPath: `${this.currentBrandName}/${this.currentLv2Name ? this.currentLv2Name + '/' : ''}${this.currentLeftName}/${
            this.curLv4Info.name
          }${parentName ? '/' + parentName : ''}`
        }
      })
    },

    onGotoList(item, parentName = '-') {
      if (item.id) {
        uni.setStorageSync('goodThingsThirdCategory', item)
      } else {
        uni.setStorageSync('goodThingsThirdCategory', [])
      }
      this.$jumpTo({
        name: 'material-good-things-list',
        params: {
          title: item.name,
          categoryId: item.id,
          recommendCategoryId: this.activeMenu.id,
          marketClassify: 'ouboni',
          thirdCategoryId: item.id,
          isNewSource: true,
          catalogPath: `${this.currentBrandName}/${this.currentLv2Name ? this.currentLv2Name + '/' : ''}${this.currentLeftName}/${
            this.curLv4Info.name
          }/${parentName}/${item.name}`
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.market-curLv4Info-menu-item {
  min-width: 164rpx;
  height: 64rpx;
  line-height: 64rpx;
  background-color: #f5f5f5;
  border-radius: 40px;
  margin-right: 16rpx;
  font-size: 28rpx;
  font-weight: 400;
  color: #333;
  text-align: center;

  &.active {
    background-color: #d1deff;
    font-weight: 500;
    color: #4378ff;
  }
}

.category-box {
  .category-title {
    padding: 24rpx 20rpx 0 20rpx;
    font-size: 28rpx;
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
      height: 156rpx;
      margin: 0 auto;
      // background-color: #f5f5f5;
      border: 1rpx solid #f5f5f5;
      overflow: hidden;
      border-radius: 6rpx;
    }
  }
}

.article {
  margin: 24rpx;

  .cover {
    height: 230rpx;
    border-radius: 16rpx;
    overflow: hidden;
  }

  .name {
    padding: 24rpx;
    font-size: 26rpx;
  }
}
</style>
