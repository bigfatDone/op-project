<template>
  <scroll-view scroll-y class="op_main op_flex op-flex-column op_height100 op-bg-color pages_scan-case" v-if="imgCdn">
    <template v-if="isLoadEnd">
      <template v-if="environmentFriendlyGrade">
        <view class="environment">
          <view class="environment-text">
            <view>
              <image :src="environmentImage" class="img"></image>
            </view>
            <text class="text1">环保等级</text>
            <text class="text2">{{ environmentFriendlyGrade }}</text>
          </view>
        </view>
      </template>
      <template v-if="codeDataList.length">
        <ul class="op_col_12 top_box op_text_center">
          <li
            class="op_inline_block top_tab"
            :class="[item2.attributeCode === 'craftCode' ? 'tab0' : 'tab1']"
            v-for="(item2, index2) in codeDataList"
            :key="index2"
          >
            <view class="op_col_12 op_flex_center">
              <image
                :src="
                  imgCdn +
                  'miniprogram/userCenter/member-v2/customShow/scanCase/code-' +
                  (item2.attributeCode === 'craftCode' ? '01.png' : '02.png')
                "
                mode="scaleToFill"
              />
            </view>
            <view class="op_col_12 code_title">
              <text :selectable="true" :user-select="true">{{ item2.attributeValues[0] }}</text>
            </view>
            <view class="op_col_12 code_name">
              <text :selectable="true" :user-select="true">{{ item2.newName }}</text>
            </view>
          </li>
        </ul>
      </template>

      <view class="op_col_12 case_box">
        <ul class="op_col_12">
          <li class="op_col_12 op_flex_center case_title_box">
            <view class="op_inline_block case_title_line"></view>
            <view class="op_inline_block case_title">产品案例</view>
            <view class="op_inline_block case_title_line"></view>
          </li>
          <template v-if="productList.length">
            <li class="op_col_12 case_li product" v-for="(item3, index3) in productList" :key="index3" @click="previewImage(index3)">
              <view class="op_col_12 op_flex">
                <image
                  class="case_img_bg op_zindex9"
                  mode="scaleToFill"
                  :lazy-load="true"
                  :src="imgCdn + item3 + '?x-oss-process=image/blur,r_40,s_40'"
                />
                <view class="op_position_absolute op_top_left0 op_zindex99 op_width_100">
                  <image
                    class="op_col_12 op_zindex99"
                    mode="aspectFit"
                    :lazy-load="true"
                    :src="imgCdn + item3 + '?x-oss-process=image/resize,p_30'"
                  />
                </view>
              </view>
            </li>
          </template>
          <li class="op_col_12 op_margin_bottom1" v-else>
            <view class="case_li_empty op_padding_top4">
              <u-empty mode="data" :icon="emptyPath" text="暂无产品案例" textSize="15" width="90"></u-empty>
            </view>
          </li>
          <li class="case_li_desc">(以上数据来源由事业部在CMS系统维护)</li>
        </ul>
      </view>

      <view class="op_col_12 tips" v-if="noDataTips">{{ noDataTips }}</view>
      <view class="op_col_12 case_box">
        <ul class="op_col_12" v-if="caseList.length">
          <li class="op_col_12 op_flex_center case_title_box">
            <view class="op_inline_block case_title_line"></view>
            <view class="op_inline_block case_title">{{ noDataTips ? '猜你喜欢' : '相关案例' }}</view>
            <view class="op_inline_block case_title_line"></view>
          </li>
          <li class="op_col_12 case_li" v-for="(item3, index3) in caseList" :key="index3">
            <view class="op_col_12 op_flex" @tap="jumpToInfo(item3)">
              <image
                class="case_img_bg op_zindex9"
                mode="scaleToFill"
                :lazy-load="true"
                :src="imgCdn + item3.coverImg + '?x-oss-process=image/blur,r_40,s_40'"
              />
              <view class="op_position_absolute op_top_left0 op_zindex99 op_width_100">
                <image
                  class="op_col_12 op_zindex99"
                  mode="aspectFit"
                  :lazy-load="true"
                  :src="imgCdn + item3.coverImg + '?x-oss-process=image/resize,p_30'"
                />
              </view>
            </view>
            <view class="op_col_12 title_box">
              <view class="op_col_12 title tag_bottom" @tap="jumpToInfo(item3)">
                <text :selectable="true" :user-select="true">{{ item3.title }}</text>
              </view>
              <ul class="op_col_12 op_flex tag_bottom tagTypes" v-if="item3.tagTypesShowList.length" @tap="jumpToInfo(item3)">
                <li class="op_flex op_flex_center area" :class="item4.code" v-for="(item4, index4) in item3.tagTypesShowList" :key="index4">
                  <text :selectable="true" :user-select="true">{{ item4.tags[0].name }}</text>
                </li>
              </ul>
              <ul
                class="op_col_12 tag_bottom craftTagTypes"
                :class="{ craftTagTypes_more: item3.craftTagTypesShowList.length > tagMaxLength && !item3.checked }"
                v-if="item3.craftTagTypesShowList.length"
              >
                <li
                  class="op_inline_block"
                  v-for="(item5, index5) in item3.craftTagTypesShowList"
                  :key="index5"
                  v-show="index5 < item3.maxLength"
                >
                  <view class="op_flex_center" :class="item5.codeType">
                    <text :selectable="true" :user-select="true">{{ item5.code }}</text>
                  </view>
                </li>
                <li class="op_inline_block" v-if="item3.craftTagTypesShowList.length > tagMaxLength" @click="changeTag(item3)">
                  <view class="op_flex_center tag_more">
                    <text class="op_inline_block">{{ item3.checked ? '收起' : '展开' }}</text>
                    <i
                      class="op_inline_block iconfont"
                      :class="{ 'icon-xiangshangjiantou': item3.checked, 'icon-xiangxiajiantou': !item3.checked }"
                    ></i>
                  </view>
                </li>
              </ul>
            </view>
          </li>
          <li class="op_col_12" v-if="isLoadAgain && pageNo < allNo">
            <NoData class="op_col_12" residueHeight="300" :hasImg="false" :desc="loadingTips" :isLoading="true" />
          </li>
          <li class="op_col_12 op_margin_bottom1" v-if="pageNo > 1 && pageNo >= allNo">
            <NoData class="op_col_12" residueHeight="300" desc="没有更多数据了" :isLoading="false" />
          </li>
        </ul>
        <NoData desc="暂无数据" :isLoading="false" v-else />
      </view>
    </template>
    <NoData :desc="!isLoadEnd ? loadingTips : noDataTips" :isLoading="!isLoadEnd" v-else />
  </scroll-view>
</template>

<script>
import CommonMixin from '../static/mixins/CommonMixin'
import NoData from '../components/NoData'
import env from '@/utils/env'
import { handlePathV2 } from '@/utils/tools'
export default {
  components: { NoData },
  mixins: [CommonMixin],
  data() {
    return {
      isLoadEnd: false,
      query: null,
      codeList: [],
      codeTypeList: ['craftCode', 'materialCode'],
      codeNameList: ['工艺编码', '材料编码'],
      codeDataList: [],
      tagMaxLength: 6,
      caseList: [],
      brandCategoryList: [],
      noDataTips: '',
      allNo: 1,
      pageNo: 0,
      pageSize: 5,
      isLoadAgain: false,
      marketCode: '',
      productList: [],
      productChannels: [],
      environmentFriendlyGrade: '',
      environmentImage: `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/scanCase/environmentImage.png`
    }
  },
  methods: {
    changeTag(item3) {
      this.$set(item3, 'maxLength', item3.maxLength > 6 ? 6 : item3.craftTagTypesShowList.length)
      this.$set(item3, 'checked', !item3.checked)
    },
    imageLoad(e, index) {
      console.log(e, '--imageLoad--', index)
    },
    async scrolltolower() {
      this.isLoadAgain = true
      await this.getCaseByMaterialCraft()
      this.isLoadAgain = false
    },
    jumpToInfo(item, type = 'navigateTo') {
      this.$jumpTo({
        type,
        name: 'case-info',
        params: {
          caseId: item.id,
          businessType: item.type,
          signupButtonIsHide: 'yes',
          buttonType: 'smallSampleCase'
        }
      })
    },
    getCodeValue(type = '') {
      if (!this?.codeDataList?.length) {
        return ''
      }
      const list = this.codeDataList.filter((x) => x.attributeCode === type)
      return list.length ? list[0].attributeValues[0] : ''
    },
    async getCaseByMaterialCraft() {
      if (this.pageNo >= this.allNo) {
        return {
          jumpToInfo: false
        }
      }
      if (this.pageNo === 0) {
        this.caseList = []
      }
      this.pageNo += 1
      const responseData = await this.$uniAjax('userCenter/getCaseByMaterialCraft', {
        brandCategoryList: this.brandCategoryList,
        pageNo: this.pageNo,
        craftCode: this.getCodeValue('craftCode'),
        pageSize: this.pageSize,
        materialCode: this.getCodeValue('materialCode'),
        marketCode: this.marketCode
      })
      const list = responseData?.data?.records?.length ? responseData.data.records : []
      list.forEach((item) => {
        item.checked = false
        item.maxLength = this.tagMaxLength
        item.tagTypesShowList = []
        if (item?.tagTypes?.length) {
          const targetList = item?.tagTypes.filter((x) => ['mianji', 'fengge'].includes(x.code))
          item.tagTypesShowList = targetList
        }
        item.craftTagTypesShowList = []
        if (item?.craftTagTypes?.length) {
          const targetList = item?.craftTagTypes.filter((x) => ['gongyi', 'cailiao'].includes(x.code))
          let list = []
          if (targetList.length) {
            targetList.forEach((item) => {
              item.tags.forEach((item2) => {
                item2.codeType = item.code
                item.checked = false
              })
            })
            list = targetList.length > 1 ? [...targetList[0].tags, ...targetList[1].tags] : targetList[0].tags
          }
          item.craftTagTypesShowList = list
        }
      })
      this.allNo = responseData?.data?.pages ? parseInt(responseData?.data?.pages) : 1
      this.caseList = this.caseList.concat(list)
      const recommendData = responseData?.data?.recommendData
      this.noDataTips = recommendData ? responseData?.message : ''
      this.$forceUpdate()
      console.log('this.caseList = ', this.caseList)
      return {
        jumpToInfo: !recommendData
      }
    },
    async getSimplePictureByParams() {
      const responseData = await this.$uniAjax('userCenter/getSimplePictureByParams', {
        applicableProductChannels: this.productChannels,
        craftCode: this.getCodeValue('craftCode'),
        materialCode: this.getCodeValue('materialCode')
      })
      this.productList = responseData?.data?.length ? responseData?.data : []
    },
    async smallSampleFromES() {
      /* this.query.xysalescode = 'CGYMA001PPWMA0386001' */
      if (!this?.query?.xysalescode) {
        return
      }
      const responseData = await this.$uniAjax('userCenter/smallSampleFromES', {
        status: 'ENABLE',
        pageNo: 1,
        pageSize: 10,
        attributeCon: [{ attributeCode: 'simpleCode', attributeValues: [this.query.xysalescode], searchType: 'EQ' }]
      })
      const list = responseData?.data?.records?.length ? responseData?.data?.records : []
      const item = list[0] || {} // 只显示一条数据
      this.marketCode = item?.marketClassify?.includes('OBL') ? 'OB-OBL1' : ''
      if (item?.attributes?.length) {
        const attributes = item?.attributes.filter((x) => this.codeTypeList.includes(x.attributeCode) && x?.attributeValues?.length)
        attributes.forEach((item2) => {
          item2.newName = this.codeNameList[this.codeTypeList.indexOf(item2.attributeCode)]
        })
        const gy = attributes.filter((x) => x.attributeCode === this.codeTypeList[0])
        const cl = attributes.filter((x) => x.attributeCode === this.codeTypeList[1])
        this.codeDataList = [...gy, ...cl]
        const environmentAttributes = item?.attributes.filter(
          (x) => x.attributeCode === 'environmentFriendlyGrade' && x?.attributeValues?.length
        )
        if (environmentAttributes && environmentAttributes.length) {
          this.environmentFriendlyGrade = environmentAttributes[0].attributeValues[0]
        }
      }
      this.brandCategoryList = Array.prototype.concat
        .apply(
          [],
          list.map((x) => x.applicableBrandCategorys)
        )
        .reduce((p, c, i) => {
          if (!p.some((x) => x.brand === c.brand && x.category === c.category)) {
            p.push({ brand: c.brand, category: c.category })
          }
          return p
        }, [])
      this.productChannels = Array.prototype.concat
        .apply(
          [],
          list.map((x) => x.applicableProductChannels)
        )
        .reduce((p, c) => {
          if (!p.some((x) => x === c)) {
            p.push(c)
          }
          return p
        }, [])
      console.log('brandCategoryList', this.brandCategoryList)
      console.log('codeDataList', this.codeDataList)
      this.getSimplePictureByParams()
      this.$forceUpdate()
    },
    async initStart() {
      if (this.isLoadEnd) {
        return
      }
      await this.smallSampleFromES()
      this.allNo = 1
      this.pageNo = 0
      await this.scrolltolower()
      /* const responseData = await this.getCaseByMaterialCraft()

      if (responseData.jumpToInfo && this.caseList.length === 1) {
        this.jumpToInfo(this.caseList[0], 'redirectTo')
        return
      } */
      this.$nextTick(async () => {
        this.isLoadEnd = true
      })
    },
    previewImage(current) {
      uni.previewImage({
        current,
        urls: this.productList.map((x) => handlePathV2({ path: x }))
      })
    }
  },
  onLoad(query) {
    this.query = query || null
    this.initStart()
  },
  async onShow() {},
  async onPullDownRefresh() {
    setTimeout(() => {
      uni.stopPullDownRefresh()
    }, 300)
    this.isLoadEnd = false
    this.initStart()
  }
}
</script>
<style lang="scss">
@import '../scss/base_reset.css';
@import '../scss/op_flex.scss';
@import '../scss/op_base.scss';
.pages_scan-case {
  image {
    height: 475rpx;
  }
}
.top_box {
  padding: 36rpx 24rpx;
}
.top_tab {
  width: 339rpx;
  height: 195rpx;
  border-radius: 8rpx;
  image {
    margin-top: 21rpx;
    width: 45rpx;
    height: 45rpx;
  }
}
.tab0 {
  background: linear-gradient(180deg, #f0d294 0%, #bb843a 100%);
}
.tab1 {
  background: linear-gradient(180deg, #68deb4 0%, #299964 100%);
  margin-left: 24rpx;
}

.code_title {
  font-size: 36rpx;
  font-family: PingFangSC-Semibold, PingFang SC;
  font-weight: 600;
  color: #ffffff;
  line-height: 50rpx;
}
.code_name {
  font-size: 32rpx;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #ffffff;
  line-height: 45rpx;
}

.tips {
  font-size: 30rpx;
  font-family: PingFangSC-Medium, PingFang SC;
  font-weight: 600;
  color: #ff7f26;
  line-height: 48rpx;
  padding: 0 180rpx 36rpx;
}

.case_box {
  padding: 0 24rpx;
  .case_title_box {
    margin-bottom: 26rpx;
    .case_title_line {
      width: 60rpx;
      height: 2rpx;
      background: #d8d8d8;
      border-radius: 3rpx;
    }
    .case_title {
      margin: 0 44rpx;
      width: 144rpx;
      height: 50rpx;
      font-size: 36rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 600;
      color: #333333;
      line-height: 50rpx;
    }
  }
}

.case_li {
  width: 702rpx;
  background: #ffffff;
  border-radius: 12rpx;
  margin-bottom: 24rpx;
  .title_box {
    padding: 24rpx 24rpx 0 24rpx;
  }
  .case_img_bg {
    width: 702rpx;
    border-top-left-radius: 12rpx;
    border-top-right-radius: 12rpx;
  }
  .case_img {
    border-top-left-radius: 12rpx;
    border-top-right-radius: 12rpx;
  }
  &_empty {
    height: 480rpx;
    background: white;
    border-radius: 12rpx;
  }
  &_desc {
    text-align: center;
    font-size: 28rpx;
    color: #ff7f26;
    padding-bottom: 50rpx;
  }
  .title {
    font-size: 36rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 600;
    color: #333333;
    line-height: 50rpx;
  }
  .tag_bottom {
    margin-bottom: 24rpx !important;
  }
  .area {
    line-height: 44rpx;
    border-radius: 6rpx;
    padding: 5rpx 12rpx;
    margin-right: 24rpx;
    text {
      font-size: 24rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      line-height: 33rpx;
    }
  }
  .craftTagTypes_more {
    overflow: hidden;
    -webkit-line-clamp: 2; // 限制行数
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
  }
  .craftTagTypes {
    li {
      margin: 0 6rpx 12rpx 0;
    }
  }
  .mianji {
    background: #eaeffb;
    color: #5375cd;
  }
  .fengge {
    background: #f8f0f4;
    color: #b76c6d;
  }
  .gongyi {
    padding: 5rpx 12rpx;
    height: 54rpx;
    background: #e6af65;
    color: #ffffff;
    border-radius: 8rpx;
  }
  .cailiao {
    padding: 5rpx 12rpx;
    height: 54rpx;
    background: #50cd9c;
    color: #ffffff;
    border-radius: 8rpx;
  }
  .tag_more {
    padding: 5rpx 12rpx;
    height: 54rpx;
    color: #4378ff;
    border-radius: 8rpx;
    text {
      font-size: 26rpx;
      font-family: MicrosoftYaHei;
      line-height: 31rpx;
      letter-spacing: 1rpx;
    }
    i {
      margin-left: 5rpx;
      font-size: 26rpx;
    }
  }
  .cailiao,
  .gongyi {
    text {
      font-size: 24rpx;
      font-family: MicrosoftYaHei;
      line-height: 31rpx;
      letter-spacing: 1rpx;
    }
  }
}
.environment {
  padding-top: 36rpx;
  .environment-text {
    display: flex;
    justify-content: center;
    text-align: center;
  }
  .text1 {
    margin-left: 10rpx;
    font-size: 34rpx;
    color: #c09959;
    font-weight: 400;
  }
  .text2 {
    margin-left: 10rpx;
    font-size: 34rpx;
    color: #bf9a59;
    font-weight: 600;
  }
  .img {
    width: 30rpx;
    height: 30rpx;
    vertical-align: middle;
    display: inline-block;
  }
}
</style>
