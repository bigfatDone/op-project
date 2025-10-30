<template>
  <view class="op_col_12 info_template_box" v-if="spaceInfo">
    <view class="op_col_12 op_flex head_box">
      <view class="op_flex head_border">&nbsp;</view>
      <view class="op_flex1 head_title">{{ spaceInfo.name }}</view>
    </view>

    <view class="op_col_12 child_column_box">
      <ul class="op_col_12" v-for="(item, index) in spaceInfo.childColumnList" :key="index">
        <li class="op_col_12 child_column3" v-if="item.type === 'commonInfo'">
          <view class="op_col_12 op_flex child_column2">
            <view class="op_flex left_title">{{ item.name }}</view>
          </view>
          <view
            class="op_col_12 op_flex special_box op-flex-content-between"
            v-for="(item3, index3) in item.childColumnList[0].columnSelectValue"
            :key="index3"
          >
            <view class="special_left op-m-l-50">
              <text class="special_title">{{ item3.name }}</text>
            </view>
            <view class="op_flex1 special_right">
              <text class="special_content">{{ item3.columnSelectValue }}</text>
              <text class="special_title right_content" v-if="item3.unit">{{ item3.unit }}</text>
            </view>
          </view>
        </li>
        <li class="op_col_12" v-else-if="item.code && item.code.includes('level_4') && item.childColumnList.length">
          <view class="op_col_12 op_flex child_column" v-for="(item4, index4) in item.childColumnList" :key="index4">
            <view class="op_flex left_title">{{ item4.name }}</view>
            <view class="op_flex1 right_title" v-if="item4.childColumnList.length">
              <template v-for="(item3, index3) in item4.childColumnList">
                <text :key="index3" @tap="goToInfo(item4)">
                  {{ index3 > 0 ? '、' : '' }}{{ item3.fillText ? item3.name + '(' : '' }}{{ item3.columnSelectValue
                  }}{{ item3.fillText ? ')' : '' }}
                </text>
              </template>
            </view>
          </view>
        </li>
        <li class="op_col_12 op_flex child_column" v-else>
          <view class="op_flex left_title">{{ item.name }}</view>
          <view class="op_flex1 right_title" v-if="item.childColumnList.length">
            <template v-for="(item3, index3) in item.childColumnList">
              <div v-if="item3.columnType === '1'" class="case-panel op-m-b-lg" :key="index3">
                <div class="image-panel op-m-b-base" @click="jumpToCaseDetail(JSON.parse(item3.columnSelectValue))">
                  <sl-image-custom
                    :lazyLoad="true"
                    :showError="false"
                    :showLoading="false"
                    :src="handlePath(JSON.parse(item3.columnSelectValue).coverImg)"
                    bgColor="transparent"
                    width="100%"
                    mode="widthFix"
                  ></sl-image-custom>
                </div>
                <div class="content op-flex-1">
                  <!-- <div class="title op-nowrap-2 op-m-b-base">{{ JSON.parse(item3.columnSelectValue).title }}</div> -->
                  <div class="tags-list op-flex op-flex-wrap">
                    <div
                      class="tag op-p-x-base op-m-r-sm op-m-b-sm"
                      v-for="tag in JSON.parse(item3.columnSelectValue).tags"
                      :key="tag.code"
                    >
                      {{ tag.name }}
                    </div>
                  </div>
                </div>
              </div>
              <div class="image-panel op-m-b-base" v-else-if="item3.columnType === '2'" :key="index3">
                <sl-image-custom
                  :src="item3.columnSelectValue"
                  :lazyLoad="true"
                  :showError="false"
                  :showLoading="false"
                  bgColor="transparent"
                  width="100%"
                  mode="widthFix"
                ></sl-image-custom>
              </div>
              <text :key="index3" @tap="goToInfo(item)" v-else>
                {{ index3 > 0 ? '、' : '' }}{{ item3.fillText ? item3.name + '(' : '' }}{{ item3.columnSelectValue
                }}{{ item3.fillText ? ')' : '' }}
              </text>
            </template>
          </view>
        </li>
      </ul>
    </view>
  </view>
</template>

<script>
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
import { handlePath } from '@/utils/tools'
export default {
  mixins: [CommonMixin],
  props: {
    title: {
      type: String,
      default: ''
    },
    tabType: {
      type: String,
      default: ''
    },
    measureInfo: {
      type: Object,
      default() {
        return null
      }
    },
    spaceInfo: {
      type: Object,
      default() {
        return null
      }
    }
  },
  data() {
    return {
      img: 'MTDS/sale-tool-frontend/images/home/home-paihangbang-new.png'
    }
  },
  computed: {},
  mounted() {},
  methods: {
    handlePath(path) {
      return handlePath(path, '720', true)
    },
    jumpToCaseDetail(item) {
      this.$jumpTo({
        name: 'case-info',
        params: {
          caseId: item.id,
          businessType: 'GUILEITUIJIAN_CASE',
          biType: 'group-case'
        }
      })
    },
    async goToInfo(item) {
      await this.buttonClickCollect('sale-tool-view-info')
      if (item?.type === 'locationAddress' && this?.measureInfo?.locationAddress?.locationAddress) {
        this.openLocation({
          lng: this.measureInfo.locationAddress.lng,
          lat: this.measureInfo.locationAddress.lat,
          locationAddress: this.measureInfo.locationAddress.locationAddress,
          locationName: this.measureInfo.locationAddress.locationAddress.split('-')[1]
        })
      }
    }
  }
}
</script>
<style lang="scss">
@import '../static/op_flex.scss';

.info_template_box {
  padding: 0 24rpx;
  margin-bottom: 20rpx;
}
.head_box {
  padding: 16rpx;
  .head_border {
    width: 8rpx;
    height: 28rpx;
    background: #4378ff;
    border-radius: 4rpx;
    margin: 8rpx 8rpx 8rpx 0;
  }
  .head_title {
    font-size: 32rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: bold;
    color: #333333;
    line-height: 45rpx;
  }
}
.child_column_box {
  background: #ffffff;
  border-radius: 16rpx;
}
.child_column {
  padding: 23rpx 24rpx;
  border-bottom: 1rpx solid #eeeeee;
}
.child_column2 {
  padding: 23rpx 24rpx;
}
.child_column3 {
  border-bottom: 1rpx solid #eeeeee;
}
.special_box {
  margin-bottom: 16rpx;
  .special_title,
  .special_content {
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
  }
  .special_title {
    color: #333333;
  }
  .special_content {
    color: #666666;
  }
  .right_content {
    margin-left: 10rpx;
  }
  .special_left,
  .special_right {
    text-align: right;
    padding: 0 24rpx 0 0;
  }
}
.left_title {
  font-size: 28rpx;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #333333;
  line-height: 42rpx;
}
.left_title2 {
  font-size: 24rpx;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #333333;
  line-height: 33rpx;
}
.right_title {
  text-align: right;
  padding-left: 60rpx;
  text {
    font-size: 28rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    line-height: 42rpx;
  }
}
.recommend_list {
  padding: 0 24rpx;
  .recommend_li {
    height: 54rpx;
    line-height: 50rpx;
    background: #f0f4ff;
    border-radius: 12rpx;
    padding: 7rpx 20rpx;
    margin: 0 24rpx 24rpx 0;
    .recommend_title {
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #000000;
      line-height: 40rpx;
    }
  }
}
.recommend_img,
.recommend_img2 {
  padding: 11rpx 24rpx 24rpx;
  img {
    width: 654rpx;
    height: 444rpx;
    background-size: 100% 100%;
    border-radius: 6rpx;
  }
}
.recommend_img {
  border-bottom: 1rpx solid #eeeeee;
}
.image-panel {
  // width: 200rpx;
  border-radius: 12rpx;
  overflow: hidden;
}
.case-panel {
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
</style>
