<template>
  <view class="op_col_12 op_height100 info_box">
    <template v-if="topTabList.length">
      <scroll-view scroll-x scroll-with-animation :scroll-into-view="scrollViewId1" @scroll="scroll1Change" class="op_col_12 top_tab">
        <view class="op_col_4" :id="'topScroll' + index" v-for="(item, index) in topTabList" :key="index" @tap="topTabChange(index)">
          <view class="op_col_12" :class="{ active_title: item.checked, normal_title: !item.checked }">
            <view class="op_inline_block title">{{ item.name }}</view>
          </view>
        </view>
      </scroll-view>
      <scroll-view scroll-y scroll-with-animation :scroll-into-view="scrollViewId2" class="op_col_12 scroll_view" :style="scrollHeight">
        <ul class="op_col_12">
          <view class="op_col_12" :id="'infoScroll' + index2" v-for="(item2, index2) in topTabList" :key="index2">
            <InfoTemplate :title="topTabList[topTabKey].name" :measureInfo="measureInfo" :spaceInfo="item2" />
          </view>
        </ul>
      </scroll-view>
      <footButton v-if="editable === 'yes'" title="编辑量尺记录" isHaveAdd="yes" @footClick="footClick" />
    </template>
    <NoData :isLoadEnd="isLoadEnd" v-else />
  </view>
</template>

<script>
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
import InfoTemplate from '@/pages-measuring/components/info-template.vue'
import NoData from '@/pages-measuring/components/no-data.vue'
import footButton from '@/pages-measuring/components/foot-button.vue'
import { mapGetters, mapActions } from 'vuex'

export default {
  components: {
    InfoTemplate,
    NoData,
    footButton
  },
  mixins: [CommonMixin],
  data() {
    return {
      query: {},
      editable: 'yes',
      isLoadEnd: false,
      scrollHeight: 'height:700px;',
      scrollLeft1: 0,
      scrollViewId1: '',
      scrollViewId2: '',
      measureInfo: null,
      topTabKey: 0,
      topTabList: [],
      // 字典列表
      dictDataList: {
        professional: {
          type: 'ROOT_MTDS_profession'
        },
        decorationStage: {
          type: 'ROOT_MTDS_super_guide_measure_gauge_zhuangxiujieduan'
        },
        decorationStyle: {
          type: 'ROOT_MTDS_house_decoration_style'
        },
        moveIntoPlan: {
          type: 'ROOT_MTDS_super_guide_measure_gauge_ruzhujihua'
        },
        space: {
          type: 'ROOT_MTDS_super_guide_measure_gauge_dingzhikongjian'
        },
        furnitureBudget: {
          type: 'ROOT_MTDS_super_guide_measure_gauge_jiajuyusuan'
        },
        houseStatus: {
          type: 'ROOT_MTDS_home_status'
        },
        // 面积
        areaDict: {
          type: 'ROOT_MTDS_common_area'
        },
        //常住人口
        populationDict: {
          type: 'ROOT_MTDS_common_population'
        },
        houseTypeDict: {
          type: 'ROOT_MTDS_common_house_type'
        },
        // 客户细节-抬手高度
        customerDetails_height: {
          type: 'ROOT_MTDS_super_guide_measure_gauge_kehuxijie_taishougaodu'
        },
        // 客户细节-肩宽
        customerDetails_width: {
          type: 'ROOT_MTDS_super_guide_measure_gauge_kehuxijie_jiankuan'
        },
        // 客户细节-鞋长
        customerDetails_length: {
          type: 'ROOT_MTDS_super_guide_measure_gauge_kehuxijie_xiechang'
        },
        // 邀约时间段
        invitationTimeDict: {
          type: 'ROOT_MTDS_super_guide_measure_gauge_yaoyueshijian_yaoyueshijianduan'
        }
      }
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName'])
  },
  mounted() {},
  methods: {
    ...mapActions(['selectDictMapByCon']),
    footClick() {
      this.$jumpTo({
        name: 'pages-measuring-book',
        params: { measuringId: this.query.measuringId, serviceId: this.query.serviceId }
      })
    },
    scroll1Change(e) {
      this.scrollLeft1 = e.detail.scrollLeft
    },
    async topTabChange(key, isScroll2 = true) {
      this.topTabKey = key
      this.topTabList.forEach((item, index) => {
        item.checked = index === key
      })
      this.$nextTick(() => {
        this.scrollViewId1 = `topScroll${key < 2 ? (this.scrollLeft1 ? 0 : key) : key}`
        if (isScroll2) {
          this.scrollViewId2 = `infoScroll${key}`
        }
      })
    },
    async setScrollHeight() {
      const responseData = await this.getSelectorInfo('.top_tab')
      if (responseData?.length && responseData[0].height) {
        this.scrollHeight = `height:${this.systemInfo.windowHeight - responseData[0].height - 71}px;`
        this.$forceUpdate()
      }
    },
    getDictName(type = '', value = '') {
      return (value && this.getDictCodeName(this.dictDataList[type].type, `${this.dictDataList[type].type}_${value}`)) || ''
    },
    setChildColumnList(type, name, columnSelectValue) {
      return {
        type,
        name: name || this.defaultShowTips,
        childColumnList: [
          {
            columnSelectValue: columnSelectValue || this.defaultShowTips,
            fillText: false
          }
        ]
      }
    },
    setYesOrNo(value) {
      return value !== 'undefined' && value !== null ? `${value === 1 ? '是' : '否'}` : this.defaultSelectTips
    },
    setDetail(name, columnSelectValue, unit) {
      return {
        name,
        columnSelectValue: columnSelectValue || '0',
        unit
      }
    },
    setFamilyInfo(data) {
      const customerDetails = data?.measureFamilyInfo?.customerDetails
      console.log('customerDetails', { ...customerDetails })
      const customerDetailsList = [
        this.setDetail('抬手高度', this.getDictName('customerDetails_height', customerDetails?.high || ''), ''),
        this.setDetail('肩宽', this.getDictName('customerDetails_width', customerDetails?.width || ''), ''),
        this.setDetail('鞋长', this.getDictName('customerDetails_length', customerDetails?.length || ''), '')
      ]
      let invitationTime = data?.measureFamilyInfo?.invitationTimeJson?.invitationTime
      invitationTime = (invitationTime && this.nowTime(1, invitationTime)) || ''
      const invitationTimeList = [
        this.setDetail('邀约日期', invitationTime || '未选择', ''),
        this.setDetail(
          '邀约时间段',
          this.getDictName('invitationTimeDict', data?.measureFamilyInfo?.invitationTimeJson?.invitationTimeDict)
        )
      ]
      let decorationStyle = this.getDictName('decorationStyle', data?.measureFamilyInfo?.decorationStyle)
      decorationStyle =
        data?.measureFamilyInfo?.decorationStyleExt && data?.measureFamilyInfo?.decorationStyle === 'else'
          ? `${decorationStyle}(${data?.measureFamilyInfo?.decorationStyleExt})`
          : decorationStyle
      data.measureFamilyInfo = {
        name: '家庭信息',
        tabType: 'familyInfo',
        childColumnList: [
          this.setChildColumnList('locationAddress', '量尺地址', data?.locationAddress?.locationAddress),
          this.setChildColumnList('customerName', '客户姓名', data?.customerName),
          this.setChildColumnList('customerTel', '客户电话', data?.customerTel),
          // this.setChildColumnList('professional', '职业', this.getDictName('professional', data?.measureFamilyInfo?.professional)),
          this.setChildColumnList('houseTypeDict', '户型', `${this.getDictName('houseTypeDict', data?.measureFamilyInfo?.houseTypeDict)}`),
          this.setChildColumnList('area', '面积', `${this.getDictName('areaDict', data?.measureFamilyInfo?.areaDict || 0)}`),
          this.setChildColumnList(
            'population',
            '常住人口',
            `${this.getDictName('populationDict', data?.measureFamilyInfo?.populationDict || 0) || '未填写'}`
          ),
          this.setChildColumnList(
            'decorationStage',
            '装修阶段',
            this.getDictName('decorationStage', data?.measureFamilyInfo?.decorationStage)
          ),
          this.setChildColumnList('decorationStyle', '装修风格', decorationStyle),
          this.setChildColumnList('moveIntoPlan', '入住计划', this.getDictName('moveIntoPlan', data?.measureFamilyInfo?.moveIntoPlan)),
          // this.setChildColumnList('space', '定制空间', this.getDictName('space', data?.measureFamilyInfo?.space)),
          this.setChildColumnList(
            'furnitureBudget',
            '家具预算',
            this.getDictName('furnitureBudget', data?.measureFamilyInfo?.furnitureBudget)
          ),
          this.setChildColumnList('houseStatus', '房屋状态', this.getDictName('houseStatus', data?.measureFamilyInfo?.houseStatus)),
          this.setChildColumnList('employCompany', '是否请装修公司', this.setYesOrNo(data?.measureFamilyInfo?.employCompany)),
          this.setChildColumnList('confirmThePlan', '是否确定装修方案', this.setYesOrNo(data?.measureFamilyInfo?.confirmThePlan)),
          this.setChildColumnList('commonInfo', '客户细节', customerDetailsList),
          this.setChildColumnList('commonInfo', '邀约时间', invitationTimeList),
          this.setChildColumnList('checkScale', '是否已复尺', this.setYesOrNo(data?.measureFamilyInfo?.checkScale))
        ],
        columnType: '0'
      }
      return data
    },
    showNodata() {
      uni.showModal({
        title: '温馨提示',
        content: '该量尺记录不存在',
        showCancel: false,
        confirmText: '好的',
        complete: () => {
          this.$back()
        }
      })
    },
    resetColumnType(item2, item3) {
      const isRecommend = item2?.columnSelectValue?.includes('推荐')
      if (item3?.columnType === null) {
        item3.columnType = isRecommend ? '1' : '0'
      }
      return item3
    },
    async getMeasureInfo() {
      if (!this?.query?.measuringId) {
        return uni.showModal({
          title: '温馨提示',
          content: '量尺记录id不存在',
          showCancel: false,
          confirmText: '好的'
        })
      }
      const responseData = await this.$http(
        'measuring/measureInfo',
        {
          module: this.query.measuringId
        },
        {
          loading: false,
          hasToast: false
        }
      )
      let data = responseData?.data || ''
      if (!data) {
        uni.showModal({
          title: '温馨提示',
          content: responseData?.message || '系统出错，请稍候再试',
          showCancel: false,
          confirmText: '好的'
        })
        return
      }
      const measureGaugeColumnList = data?.measureGaugeColumnList?.length ? data?.measureGaugeColumnList : []
      data = this.setFamilyInfo(data)
      measureGaugeColumnList.unshift(data?.measureFamilyInfo)
      this.measureInfo = data
      measureGaugeColumnList.forEach((item, index) => {
        item.scrollTop = 0
        item.checked = index === this.topTabKey
        item.tabType = item.tabType || 'spaceInfo'
        item.childColumnList.forEach((item2) => {
          item2.childColumnList.forEach((item3) => {
            item3 = this.resetColumnType(item2, item3)
          })
        })
      })
      this.topTabList = measureGaugeColumnList
      this.$forceUpdate()
    },
    async getDictData() {
      const dictTypeList = Object.keys(this.dictDataList).map((x) => {
        return this.dictDataList[x].type
      })
      await this.selectDictMapByCon({
        dictTypeList,
        restart: true
      })
    },
    async initStart() {
      await this.getDictData()
      await this.getMeasureInfo()
      this.isLoadEnd = true
      this.$nextTick(async () => {
        await this.setScrollHeight()
      })
    }
  },
  onLoad(query) {
    this.editable = query.editable || 'yes'
    this.query = query || {}
  },
  async onShow() {
    this.initStart()
  }
}
</script>
<style lang="scss">
@import './static/op_flex.scss';

.info_box {
  background: #f1f3f5;
}
.top_tab {
  text-align: center;
  height: 84rpx;
  line-height: 84rpx;
  background: #ffffff;
  white-space: nowrap;
  .title {
    height: 80rpx;
  }
  .active_title {
    font-size: 34rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #4378ff;
    .title {
      border-bottom: 4rpx solid #4378ff;
    }
  }
  .normal_title {
    font-size: 34rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
  }
}
</style>
