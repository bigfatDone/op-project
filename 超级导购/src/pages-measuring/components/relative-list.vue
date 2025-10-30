<template>
  <view class="op_col_12 relative_box" v-if="imgNoCdn">
    <view class="op_col_12 relative_title" v-if="title">{{ title }}</view>
    <ul class="op_col_12 relative_ul">
      <li class="op_col_6 relative_li" v-for="(item, index) in relativeList" :key="index">
        <view class="" :class="{ left_img: index % 2 === 0, right_img: index % 2 === 1 }" @click="jumpToCollection(item)">
          <view class="op_col_12">
            <img :src="imgNoCdn + item.icon" />
          </view>
          <view class="op_col_12 relative_title">{{ item.name }}</view>
        </view>
      </li>
    </ul>
  </view>
</template>

<script>
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
export default {
  mixins: [CommonMixin],
  props: {
    title: {
      type: String,
      default: '相关资料'
    },
    relatedMaterials: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      defaultImg: 'MTDS/sale-tool-frontend/images/home/home-paihangbang-new.png',
      relativeInfo: '',
      relativeList: []
    }
  },
  computed: {},
  watch: {
    relatedMaterials: {
      immediate: true,
      deep: true,
      handler() {
        this.getCmsList(this.relatedMaterials)
      }
    }
  },
  mounted() {},
  methods: {
    async getCmsList(categoryId) {
      const responseData = await this.$http(
        'measuring/cmsList',
        {
          module: categoryId,
          pageNo: 1,
          pageSize: 20
        },
        {
          loading: false,
          hasToast: false
        }
      )
      const relativeInfo = responseData?.data || null
      const list = relativeInfo?.children?.length ? relativeInfo.children : []
      list.forEach((item) => {
        if (!item.icon) {
          item.icon = this.defaultImg
        }
      })
      this.relativeList = list
      this.$forceUpdate()
    },
    async jumpToCollection(item) {
      await this.buttonClickCollect('sale-tool-view-info')
      this.$jumpTo({
        name: 'pages-measuring-collection',
        params: { collectId: item.businessId, title: item.name }
      })
    }
  }
}
</script>
<style lang="scss">
@import '../static/op_flex.scss';

.relative_box {
  padding: 0 24rpx;
  .relative_title {
    font-size: 26rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    margin-bottom: 20rpx;
  }
  .relative_ul {
    .relative_li {
      margin-bottom: 28rpx;
      .left_img,
      .right_img {
        width: 234rpx;
        img {
          width: 234rpx;
          height: 234rpx;
          background-size: 100% 100%;
          border-radius: 8rpx;
        }
      }
      .left_img {
        margin-right: 12rpx;
      }
      .right_img {
        margin-left: 12rpx;
      }
      .relative_title {
        font-size: 24rpx;
        font-family: PingFangSC-Medium, PingFang SC;
        font-weight: bold;
        color: #333333;
        line-height: 42rpx;
        text-align: center;
      }
    }
  }
}
</style>
