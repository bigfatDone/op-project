<template>
  <view class="op-p-x-lg">
    <template v-for="(item, index) in dataList">
      <div class="case-panel op-m-b-lg" :key="index">
        <div class="image-panel op-m-b-base" @click="jumpToDetail(item)">
          <sl-image-custom
            :lazyLoad="true"
            :showError="false"
            :showLoading="false"
            :src="handlePath(item.coverImg)"
            bgColor="transparent"
            width="100%"
            mode="widthFix"
          ></sl-image-custom>
          <div class="delote-btn op-flex-xy-center" @click.stop="deleteItem(index)">
            <u-icon name="trash" color="#fff" size="30rpx"></u-icon>
          </div>
        </div>
        <div class="content op-flex-1">
          <div class="tags-list op-flex op-flex-wrap">
            <div class="tag op-p-x-base op-m-r-sm op-m-b-sm" v-for="tag in item.tags" :key="tag.code">{{ tag.name }}</div>
          </div>
        </div>
      </div>
    </template>

    <view class="op-flex-xy-center op-flex-column add_box" @tap="toAddRecommend()">
      <view class="iconfont icon-jia"></view>
      <view class="add_title op-m-t-lg">查看添加柜类推荐</view>
    </view>
  </view>
</template>

<script>
import { handlePath, isJSON } from '@/utils/tools'
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
export default {
  mixins: [CommonMixin],
  props: {
    list: {
      type: Array,
      default: () => []
    },
    tagParentId: {
      type: String,
      default: ''
    },
    selectSpaceCode: {
      type: String,
      default: ''
    },
    selectColumnCode: {
      type: String,
      default: ''
    },
    pageCallBack: {
      type: String,
      default: 'yiguituijianCallback'
    }
  },
  data() {
    return {
      img: 'MTDS/sale-tool-frontend/images/home/home-paihangbang-new.png'
    }
  },
  computed: {
    dataList() {
      return this.list.reduce((prev, next) => {
        if (next.checked && isJSON(next.columnSelectValue)) {
          prev.push(JSON.parse(next.columnSelectValue))
        }
        return prev
      }, [])
    }
  },
  methods: {
    checkIsEmpty() {
      if (this.dataList.length === 0) {
        this.toAddRecommend()
      }
    },
    handlePath(path) {
      return handlePath(path, '720', true)
    },
    deleteItem(index) {
      this.$emit('delete', index)
    },
    jumpToDetail(item) {
      this.$jumpTo({
        name: 'case-info',
        params: {
          caseId: item.id,
          businessType: 'GUILEITUIJIAN_CASE',
          biType: 'group-case'
        }
      })
    },
    async toAddRecommend() {
      await this.buttonClickCollect('sale-tool-view-info')
      this.$jumpTo({
        name: 'pages-measuring-recommend',
        params: {
          id: this.tagParentId,
          selectSpaceCode: this.selectSpaceCode,
          selectColumnCode: this.selectColumnCode,
          pageCallBack: this.pageCallBack
        }
      })
    }
  }
}
</script>
<style lang="scss">
.case-panel {
  .image-panel {
    // width: 200rpx;
    border-radius: 12rpx;
    overflow: hidden;
    position: relative;
    .delote-btn {
      position: absolute;
      right: 24rpx;
      top: 24rpx;
      width: 60rpx;
      height: 60rpx;
      border-radius: 12rpx;
      background-color: rgba(0, 0, 0, 0.5);
    }
  }
  .title {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #000000;
    line-height: 2.5em;
  }
  .tags-list .tag {
    height: 54rpx;
    background: #f0f4ff;
    border-radius: 12rpx;

    text-align: center;
    font-size: 28rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #000000;
    line-height: 54rpx;
  }
}
.add_box {
  padding: 36rpx 0;
  width: 492rpx;
  height: 170rpx;
  margin-bottom: 24rpx;
  background: #f0f4ff;
  border-radius: 9rpx;
  .iconfont {
    color: #4378ff;
  }
  .add_title {
    font-size: 28rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #4378ff;
    line-height: 40rpx;
  }
}
</style>
