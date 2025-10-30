<template>
  <view class="hot-box">
    <!-- <view class="hot-head">
      <view>热门榜单</view>
    </view> -->
    <scroll-view class="hot-scroll" scroll-x="true">
      <view class="hot-scroll-item" v-for="(item, index) in listArr" :key="index">
        <view class="hot-scroll-item-headbg"></view>
        <view class="hot-scroll-item-head">
          <image :src="hotImage" class="image"></image>
          <view class="title">{{ item.title }}</view>
        </view>
        <view class="hot-scroll-item-list">
          <view v-for="(items, indexs) in item.list" :key="indexs" @click="handleToDetail(items)">
            <view class="hot-case1" v-if="indexs < 3">
              <view class="op-flex-y-center" style="width: 100%">
                <view class="hot-case1-image-box">
                  <view
                    class="hot-case1-number"
                    :style="{
                      background:
                        indexs === 0
                          ? 'linear-gradient(180deg, #FF9597 0%, #FF5C5D 100%)'
                          : indexs === 1
                          ? ' linear-gradient(180deg, #FCD09A 0%, #F8A361 100%)'
                          : 'linear-gradient(180deg, #FCE58F 0%, #F8C656 100%)'
                    }"
                  >
                    {{ indexs + 1 }}
                  </view>
                  <image :lazy-load="true" style="width: 150rpx; height: 115rpx" :src="coverImageUrl(item.type, items)"></image>
                </view>
                <view class="hot-case1-detail">
                  <view class="hot-case1-detail-title op-nowrap">{{ items.title }}</view>
                  <view class="hot-case1-detail-tags" v-if="item.type === 'CASE'">
                    <view class="case-tag" :class="tag.typeCode" v-for="tag in items.tags" :key="tag.code">{{ tag.name }}</view>
                  </view>
                </view>
              </view>
            </view>
            <view class="hot-case2" v-else>
              <view class="hot-case2-number">
                {{ indexs + 1 }}
              </view>
              <view class="hot-case2-title op-nowrap">{{ items.title }}</view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>
<script>
import { handlePath, getRangArr } from '@/utils/tools'
import env from '@/utils/env'
const hotImage = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/searchHot.png`
export default {
  props: {
    // 是否只搜索文字
    isKeyword: {
      type: Boolean,
      default: true
    },
    type: {
      type: String,
      default: 'CASE'
    }
  },
  data() {
    return {
      hotParams: {
        pageNo: 1,
        pageSize: 8,
        businessType: 'CASE'
      },
      listArr: [],
      hotImage
    }
  },
  mounted() {
    this.initData()
  },
  methods: {
    coverImageUrl(type, item) {
      if (type === 'CASE' || type === 'PRODUCT' || type === 'product' || type === 'MATERIAL') {
        return handlePath(item?.coverImg, 720, true)
      } else {
        return handlePath(item?.coverImg, 720, true)
      }
    },
    async initData() {
      await this.getGroupCase()
      await this.getTemplateCase()
      await this.getLocalCase()
      await this.getProduction()
      await this.getMaterial()
      await this.getBrandCulture()
      await this.getCertificate_manual()
    },
    // 精品案例
    async getGroupCase() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'DESIGN_CASE',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 50,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      const records = data.records.map((item) => {
        const tags = []
        item.tagTypes &&
          item.tagTypes.forEach((types) => {
            if ((types.code === 'mianji' || types.code === 'fengge') && types.tags && types.tags.length) {
              tags.push({
                code: types.tags[0]['code'],
                name: types.tags[0]['name'],
                typeCode: types.code,
                typeName: types.name
              })
            }
          })
        item.tags = tags
        return item
      })
      data.records && data.records.length && this.listArr.push({ title: '精品案例', type: 'CASE', list: getRangArr(records) })
    },
    // 本地案例
    async getLocalCase() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'LOCAL_CASE',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 50,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      const records = data.records.map((item) => {
        const tags = []
        item.tagTypes &&
          item.tagTypes.forEach((types) => {
            if ((types.code === 'mianji' || types.code === 'fengge') && types.tags && types.tags.length) {
              tags.push({
                code: types.tags[0]['code'],
                name: types.tags[0]['name'],
                typeCode: types.code,
                typeName: types.name
              })
            }
          })
        item.tags = tags
        return item
      })
      data.records && data.records.length && this.listArr.push({ title: '本地案例', type: 'CASE', list: getRangArr(records) })
    },
    // 样板案例
    async getTemplateCase() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'TEMPLATE_CASE',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 50,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      const records = data.records.map((item) => {
        const tags = []
        item.tagTypes &&
          item.tagTypes.forEach((types) => {
            if ((types.code === 'mianji' || types.code === 'fengge') && types.tags && types.tags.length) {
              tags.push({
                code: types.tags[0]['code'],
                name: types.tags[0]['name'],
                typeCode: types.code,
                typeName: types.name
              })
            }
          })
        item.tags = tags
        return item
      })
      data.records && data.records.length && this.listArr.push({ title: '总部展厅', type: 'CASE', list: getRangArr(records) })
    },
    // 产品
    async getProduction() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'PRODUCT',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 50,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      data.records && data.records.length && this.listArr.push({ title: '产品', type: 'PRODUCT', list: getRangArr(data.records) })
    },
    //装修话题
    async getMaterial() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'MATERIAL',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 50,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      data.records && data.records.length && this.listArr.push({ title: '装修话题', type: 'MATERIAL', list: getRangArr(data.records) })
    },
    // 品牌文化
    async getBrandCulture() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'BRAND_CULTURE',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 50,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      data.records &&
        data.records.length &&
        this.listArr.push({ title: '品牌文化', type: ' BRAND_CULTURE', list: getRangArr(data.records) })
    },
    // 证书手册
    async getCertificate_manual() {
      const { status, data, message } = await this.$http(
        'case/fullSearch',
        {
          businessType: 'CERTIFICATE_MANUAL',
          desc: true,
          keyWord: '',
          orderBy: 'hot',
          pageNo: 1,
          pageSize: 50,
          tags: []
        },
        { loading: false }
      )
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      data.records &&
        data.records.length &&
        this.listArr.push({ title: '证书手册', type: 'CERTIFICATE_MANUAL', list: getRangArr(data.records) })
    },
    handleHotSearch(data) {
      this.$emit('search', data)
    },
    // 跳转案例库详情
    handleToDetail(item) {
      // 跳转到案例详情
      let routeName = ''
      const params = {
        businessType: item.businessType || item.type
      }
      switch (params.businessType) {
        case 'DESIGN_CASE':
          routeName = 'case-info'
          params.caseId = item.id
          break
        case 'TEMPLATE_CASE':
          routeName = 'case-info'
          params.caseId = item.id
          break
        case 'LOCAL_CASE':
          routeName = 'case-info'
          params.caseId = item.id
          break
        case 'KN_CASE':
          routeName = 'case-info'
          params.caseId = item.id
          break
        case 'MATERIAL':
          routeName = 'mcs-article-detail'
          params.articleId = item.id
          params.categoryId = item.categoryId
          break
        case 'PRODUCT':
        case 'product':
          routeName = 'material-good-things-detail'
          params.articleId = item.id
          params.categoryId = item.categoryId
          break
        case 'BRAND_CULTURE':
          routeName = 'mcs-article-detail'
          params.articleId = item.id
          params.categoryId = item.categoryId
          params.title = item.name
          break
        default:
          routeName = 'case-info'
          params.caseId = item.id
          break
      }
      this.$jumpTo({
        name: routeName,
        params: params
      })
    },
    getSplice(item, num = 8) {
      const splice = item.categoryId.toString().slice(0, num)
      const arr = [
        '14010201', // 家配套餐
        '14010212', // 整家木门/背景墙
        '14010210', // 生活百货
        '14010209' // 软装家纺
      ]
      // const arr = ['20602', '20603', '20604', '414', '415']
      return arr.includes(splice)
    }
  }
}
</script>
<style lang="scss" scoped>
.hot-box {
  padding: 36rpx 0 0 36rpx;
  .hot-head {
    padding: 24rpx 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 30rpx;
    color: #333;
    font-weight: 600;
    .iconfont {
      color: #999;
      font-size: 40rpx;
    }
  }
  .hot-scroll {
    white-space: nowrap;
    width: 100%;
    .hot-scroll-item {
      position: relative;
      margin-right: 36rpx;
      border-radius: 16rpx;
      overflow: hidden;
      display: inline-block;
      width: 80%;
      .hot-scroll-item-headbg {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100rpx;
        background: linear-gradient(#fef8d9, #fff);
      }
      .hot-scroll-item-head {
        display: flex;
        align-items: center;
        padding: 24rpx 36rpx 0;
        .image {
          width: 30rpx;
          height: 36rpx;
          z-index: 10;
        }
        .title {
          color: #b67620;
          font-size: 32rpx;
          font-weight: 600;
          margin-left: 16rpx;
          z-index: 10;
        }
      }
      .hot-scroll-item-list {
        padding: 30rpx 36rpx;
        .hot-case1 {
          margin-bottom: 24rpx;
          .hot-case1-image-box {
            width: 150rpx;
            height: 120rpx;
            border-radius: 8rpx;
            position: relative;
            z-index: 10;
          }
          .hot-case1-number {
            position: absolute;
            left: 0;
            top: 0;
            width: 28rpx;
            height: 28rpx;
            text-align: center;
            line-height: 28rpx;
            border-radius: 4rpx;
            color: #fff;
            font-size: 22rpx;
            font-weight: bold;
          }
          .hot-case1-detail {
            width: calc(100% - 180rpx);
            margin-left: 24rpx;
            .hot-case1-detail-title {
              font-size: 28rpx;
              font-weight: 400;
              color: #4f4f4f;
            }
            .hot-case1-detail-tags {
              display: flex;
              margin-top: 12rpx;
              .case-tag {
                border-radius: 4rpx;
                margin-right: 12rpx;
                padding: 4rpx 12rpx;
                font-size: 20rpx;
                font-weight: 400;
              }
              .mianji {
                background: #eaeffb;
                color: #5375cd;
              }
              .fengge {
                background: #f8f0f4;
                color: #b76c6d;
              }
            }
          }
        }
        .hot-case2 {
          display: flex;
          align-items: center;
          margin-bottom: 24rpx;
          .hot-case2-number {
            width: 28rpx;
            height: 28rpx;
            background: #ccc;
            border-radius: 4rpx;
            text-align: center;
            line-height: 28rpx;
            font-size: 22rpx;
            color: #fff;
            font-weight: bold;
          }
          .hot-case2-title {
            font-size: 28rpx;
            font-weight: 400;
            color: #4e4e4e;
            margin-left: 30rpx;
            width: calc(100% - 40rpx);
          }
        }
      }
    }
  }
}
</style>
