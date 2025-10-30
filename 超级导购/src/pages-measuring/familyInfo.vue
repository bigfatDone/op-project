<template>
  <view class="pages-measuring_family-info-form">
    <sl-navbar :showSearchBtn="false" :autoBack="false" @customBack="customBack"></sl-navbar>
    <view class="familyInfo-form">
      <u-form :model="params" :labelStyle="{ fontSize: '24rpx' }" labelPosition="left">
        <u-form-item label="关联客户：" labelWidth="200rpx" borderBottom @click="chooseCustomer()">
          <text class="op-text-right op-font-sm">{{ customerShowData || '请选择客户' }}</text>
          <view slot="right" class="op-p-l-10">
            <u-icon name="arrow-right" color="#999"></u-icon>
          </view>
        </u-form-item>
        <u-form-item label="量尺地址" labelWidth="200rpx" borderBottom>
          <view @click="selectAddress('input')">
            <u-textarea
              u-textarea
              v-model="measureInfo.locationAddress.locationAddress"
              v-if="measureInfo.locationAddress.locationAddress"
              placeholder="请选择并完善地址"
              autoHeight
            ></u-textarea>
            <view v-else class="op-text-right op-font-sm">请选择并完善地址</view>
          </view>
          <view slot="right" class="op-p-l-10" @click="selectAddress('btn')">
            <sl-icon name="weizhi" color="#4378ff"></sl-icon>
          </view>
        </u-form-item>
        <view class="family-info__case" v-if="localCaseList.length">
          <view class="case-group">
            <view class="case-group__title">本地案例推荐：</view>
            <view class="part-label op-flex-x-center op-flex-wrap op-flex-between">
              <template v-for="(item, index) in localCaseList">
                <view :key="index" size="12" style="width: calc(50% - 12rpx)">
                  <CaseItem :item="item" source="measuringCase" :process="720"></CaseItem>
                </view>
              </template>
            </view>
            <view class="case-group__more" @click="$jumpTo({ name: 'local-case', params: { fromPage: 'measuring' } })">
              查看更多本地案例 &gt;
            </view>
          </view>
        </view>
        <u-form-item label="装修风格：" labelWidth="200rpx" labelPosition="top" :borderBottom="params.decorationStyle !== 'else'">
          <u-radio-group v-model="params.decorationStyle" placement="row">
            <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
              <u-radio
                v-for="(item, index) in dictListMapData['ROOT_MTDS_house_decoration_style']"
                :key="index"
                size="12"
                :label="item.label"
                labelSize="12"
                :name="item.value"
                :customStyle="{ 'margin-left': '12rpx' }"
              ></u-radio>
            </view>
          </u-radio-group>
        </u-form-item>
        <u-form-item label=" " borderBottom v-if="params.decorationStyle === 'else'">
          <u-input
            v-model="params.decorationStyleExt"
            inputAlign="right"
            disabledColor="#fff"
            placeholder="请输入其它"
            border="none"
          ></u-input>
        </u-form-item>
        <u-form-item label="户型：" labelWidth="200rpx" labelPosition="top" borderBottom>
          <u-radio-group v-model="params.houseTypeDict" placement="row">
            <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
              <u-radio
                v-for="(item, index) in dictListMapData['ROOT_MTDS_common_house_type']"
                :key="index"
                size="12"
                :label="item.label"
                labelSize="12"
                :name="item.value"
                :customStyle="{ 'margin-left': '12rpx' }"
              ></u-radio>
            </view>
          </u-radio-group>
        </u-form-item>
        <u-form-item label="面积：" label-width="200rpx" labelPosition="top" borderBottom>
          <u-radio-group v-model="params.areaDict" placement="row">
            <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
              <u-radio
                v-for="(item, index) in dictListMapData['ROOT_MTDS_common_area']"
                :key="index"
                size="12"
                :label="item.label"
                labelSize="12"
                :name="item.value"
                :customStyle="{ 'margin-left': '12rpx' }"
              ></u-radio>
            </view>
          </u-radio-group>
        </u-form-item>
        <view v-if="showMoreForm">
          <u-form-item label="常住人口：" label-width="200rpx" labelPosition="top" borderBottom>
            <u-radio-group v-model="params.populationDict" placement="row">
              <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                <u-radio
                  v-for="(item, index) in dictListMapData['ROOT_MTDS_common_population']"
                  :key="index"
                  size="12"
                  :label="item.label"
                  labelSize="12"
                  :name="item.value"
                  :customStyle="{ 'margin-left': '12rpx' }"
                ></u-radio>
              </view>
            </u-radio-group>
          </u-form-item>
          <u-form-item label="房屋状态：" labelWidth="200rpx" labelPosition="top" borderBottom>
            <u-radio-group v-model="params.houseStatus" placement="row">
              <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                <u-radio
                  v-for="(item, index) in dictListMapData['ROOT_MTDS_home_status']"
                  :key="index"
                  size="12"
                  :label="item.label"
                  labelSize="12"
                  :name="item.value"
                  :customStyle="{ 'margin-left': '12rpx' }"
                ></u-radio>
              </view>
            </u-radio-group>
          </u-form-item>
          <u-form-item label="装修阶段：" labelWidth="200rpx" labelPosition="top" borderBottom>
            <u-radio-group v-model="params.decorationStage" placement="row">
              <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                <u-radio
                  v-for="(item, index) in dictListMapData['ROOT_MTDS_super_guide_measure_gauge_zhuangxiujieduan']"
                  :key="index"
                  size="12"
                  :label="item.label"
                  labelSize="12"
                  :name="item.value"
                  :customStyle="{ 'margin-left': '12rpx' }"
                ></u-radio>
              </view>
            </u-radio-group>
          </u-form-item>
          <u-form-item label="是否请装修公司：" label-width="280rpx" labelPosition="top" borderBottom>
            <u-radio-group v-model="params.employCompany" placement="row">
              <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                <u-radio
                  v-for="(item, index) in dictListMapData['employCompany']"
                  :key="index"
                  size="12"
                  :label="item.label"
                  labelSize="12"
                  :name="item.value"
                  :customStyle="{ 'margin-left': '12rpx' }"
                ></u-radio>
              </view>
            </u-radio-group>
          </u-form-item>
          <u-form-item label="是否确定装修方案：" label-width="280rpx" labelPosition="top" borderBottom>
            <u-radio-group v-model="params.confirmThePlan" placement="row">
              <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                <u-radio
                  v-for="(item, index) in dictListMapData['confirmThePlan']"
                  :key="index"
                  size="12"
                  :label="item.label"
                  labelSize="12"
                  :name="item.value"
                  :customStyle="{ 'margin-left': '12rpx' }"
                ></u-radio>
              </view>
            </u-radio-group>
          </u-form-item>
          <u-form-item label="家具预算：" labelWidth="200rpx" labelPosition="top" borderBottom>
            <u-radio-group v-model="params.furnitureBudget" placement="row">
              <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                <u-radio
                  v-for="(item, index) in dictListMapData['ROOT_MTDS_super_guide_measure_gauge_jiajuyusuan']"
                  :key="index"
                  size="12"
                  :label="item.label"
                  labelSize="12"
                  :name="item.value"
                  :customStyle="{ 'margin-left': '12rpx' }"
                ></u-radio>
              </view>
            </u-radio-group>
          </u-form-item>
          <u-form-item label="入住计划：" labelWidth="200rpx" labelPosition="top" borderBottom>
            <u-radio-group v-model="params.moveIntoPlan" placement="row">
              <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                <u-radio
                  v-for="(item, index) in dictListMapData['ROOT_MTDS_super_guide_measure_gauge_ruzhujihua']"
                  :key="index"
                  size="12"
                  :label="item.label"
                  labelSize="12"
                  :name="item.value"
                  :customStyle="{ 'margin-left': '12rpx' }"
                ></u-radio>
              </view>
            </u-radio-group>
          </u-form-item>
          <u-form-item label="客户细节：" labelWidth="200rpx" labelPosition="top" borderBottom>
            <view class="op-p-l-10">
              <u-form-item label="抬手高度" labelWidth="200rpx" labelPosition="top">
                <u-radio-group v-model="params.customerDetails.high" placement="row">
                  <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                    <u-radio
                      v-for="(item, index) in dictListMapData['ROOT_MTDS_super_guide_measure_gauge_kehuxijie_taishougaodu']"
                      :key="index"
                      size="12"
                      :label="item.label"
                      labelSize="12"
                      :name="item.value"
                      :customStyle="{ 'margin-left': '12rpx' }"
                    ></u-radio>
                  </view>
                </u-radio-group>
              </u-form-item>
            </view>
            <view class="op-p-l-10">
              <u-form-item label="肩宽：" labelWidth="200rpx" labelPosition="top">
                <u-radio-group v-model="params.customerDetails.width" placement="row">
                  <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                    <u-radio
                      v-for="(item, index) in dictListMapData['ROOT_MTDS_super_guide_measure_gauge_kehuxijie_jiankuan']"
                      :key="index"
                      size="12"
                      :label="item.label"
                      labelSize="12"
                      :name="item.value"
                      :customStyle="{ 'margin-left': '12rpx' }"
                    ></u-radio>
                  </view>
                </u-radio-group>
              </u-form-item>
            </view>
            <view class="op-p-l-10">
              <u-form-item label="鞋长：" labelWidth="200rpx" labelPosition="top">
                <u-radio-group v-model="params.customerDetails.length" placement="row">
                  <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                    <u-radio
                      v-for="(item, index) in dictListMapData['ROOT_MTDS_super_guide_measure_gauge_kehuxijie_xiechang']"
                      :key="index"
                      size="12"
                      :label="item.label"
                      labelSize="12"
                      :name="item.value"
                      :customStyle="{ 'margin-left': '12rpx' }"
                    ></u-radio>
                  </view>
                </u-radio-group>
              </u-form-item>
            </view>
          </u-form-item>
          <u-form-item label="邀约时间：" labelWidth="200rpx" labelPosition="top" borderBottom>
            <view class="op-p-l-10">
              <u-form-item label="邀约日期" labelWidth="200rpx" @click="showPickerDate = true">
                <u-input
                  :value="formatDate(params.invitationTimeJson.invitationTime, 'yyyy-MM-dd')"
                  disabled
                  fontSize="24rpx"
                  inputAlign="right"
                  disabledColor="#fff"
                  placeholder="请选择日期"
                  border="none"
                ></u-input>
                <view slot="right" class="op-p-l-10">
                  <u-icon name="arrow-right" color="#999"></u-icon>
                </view>
              </u-form-item>
            </view>
            <view class="op-p-l-10">
              <u-form-item label="邀约时间段：" labelWidth="200rpx" labelPosition="top">
                <u-radio-group v-model="params.invitationTimeJson.invitationTimeDict" placement="row">
                  <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                    <u-radio
                      v-for="(item, index) in dictListMapData['ROOT_MTDS_super_guide_measure_gauge_yaoyueshijian_yaoyueshijianduan']"
                      :key="index"
                      size="12"
                      :label="item.label"
                      labelSize="12"
                      :name="item.value"
                      :customStyle="{ 'margin-left': '12rpx' }"
                    ></u-radio>
                  </view>
                </u-radio-group>
              </u-form-item>
            </view>
            <!-- <view>
              <sl-cell>
                <view slot="title" @click="showMsgTip">
                  <u-text suffixIcon="question-circle" text="短信提醒"></u-text>
                </view>
                <view>
                  <u-checkbox-group>
                    <u-checkbox v-model="checked" label="开启"></u-checkbox>
                  </u-checkbox-group>
                </view>
              </sl-cell>
            </view> -->
          </u-form-item>
          <u-form-item label="是否已复尺：" labelWidth="200rpx">
            <u-radio-group v-model="params.checkScale" placement="row">
              <view class="op-p-y-20 op-flex-1 op-flex op-flex-wrap">
                <u-radio
                  v-for="(item, index) in dictListMapData['checkScale']"
                  :key="index"
                  size="12"
                  :label="item.label"
                  labelSize="12"
                  :name="item.value"
                  :customStyle="{ 'margin-left': '12rpx' }"
                ></u-radio>
              </view>
            </u-radio-group>
          </u-form-item>
        </view>
      </u-form>
      <view class="collapse-panel op-flex-xy-center" @click="showMoreForm = !showMoreForm">
        <text class="op-m-r-lg">{{ showMoreForm ? '收起记录填写' : '展开更多记录填写' }}</text>
        <u-icon :name="showMoreForm ? 'arrow-up' : 'arrow-down'" color="#666" size="24rpx"></u-icon>
      </view>
    </view>
    <view class="familyInfo-footer">
      <view class="btn" @click="submitForm">继续添加量尺记录</view>
    </view>
    <!-- 选择日期 -->
    <u-calendar
      :show="showPickerDate"
      mode="single"
      :defaultDate="defaultDate"
      @confirm="pickerDateConfirm"
      @close="showPickerDate = false"
    ></u-calendar>
    <!-- 新增量尺记录start -->
    <add-record-confirm ref="addRecordConfirmRef" fromType="index" title="新增量尺记录" @addRecordCallback="addRecordCallback" />
  </view>
</template>

<script>
import { deepClone, formatDate } from '@/utils/tools'
import { chooseLocation } from '@/utils/uniapi'
import { Modal } from '@/utils/dialog'
import { mapActions } from 'vuex'
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'

import AddRecordConfirm from '@/pages-measuring/components/add-record-confirm.vue'
import CaseItem from '@/components/business/case-scroll-list/item.vue'

export default {
  components: {
    AddRecordConfirm,
    CaseItem
  },
  mixins: [CommonMixin],
  data() {
    const booleanOptions = [
      { label: '是', value: 1 },
      { label: '否', value: 0 }
    ]
    return {
      checked: false,
      params: {
        id: '',
        measureGaugeInfoId: '', //外面的量尺id

        decorationStyle: '', // 装修风格
        decorationStyleExt: '', // 装修风格-其它
        houseTypeDict: '', // 户型
        areaDict: '', // 面积
        populationDict: '', // 常住人口
        houseStatus: '', // 房屋状态
        decorationStage: '', // 装修阶段
        employCompany: '', // 是否请装修公司(0-否；1-是)
        confirmThePlan: '', // 是否确定装修方案(0-否；1-是)
        furnitureBudget: '', // 家具预算
        moveIntoPlan: '', // 入住计划
        customerDetails: {
          high: '', // 客户细节-抬手高度
          width: '', // 客户细节-肩宽
          length: '' // 客户细节-鞋长
        },
        // 邀约时间
        invitationTimeJson: {
          invitationTime: '', // 邀约日期
          invitationTimeDict: '' // 邀约时间段
        },
        checkScale: '' // 是否已复尺(0-否；1-是)
      },
      // 字典列表
      dictListMapData: {
        ROOT_MTDS_common_house_type: [], // 通用-户型
        ROOT_MTDS_common_area: [], // 通用-面积
        ROOT_MTDS_common_population: [], // 通用-人口
        ROOT_MTDS_house_decoration_style: [], // 房屋-装修风格
        ROOT_MTDS_home_status: [], // 房屋-状态
        ROOT_MTDS_super_guide_measure_gauge_zhuangxiujieduan: [], // 装修阶段
        ROOT_MTDS_super_guide_measure_gauge_ruzhujihua: [], // 入住计划
        ROOT_MTDS_super_guide_measure_gauge_jiajuyusuan: [], // 家居预算
        ROOT_MTDS_super_guide_measure_gauge_kehuxijie_taishougaodu: [], // 客户细节-抬手高度
        ROOT_MTDS_super_guide_measure_gauge_kehuxijie_jiankuan: [], // 客户细节-肩宽
        ROOT_MTDS_super_guide_measure_gauge_kehuxijie_xiechang: [], // 客户细节-鞋长
        ROOT_MTDS_super_guide_measure_gauge_yaoyueshijian_yaoyueshijianduan: [], // 邀约时间段
        employCompany: booleanOptions, // 是、否
        confirmThePlan: booleanOptions, // 是、否
        checkScale: booleanOptions // 是、否
      },
      showPickerDate: false, // 选择日期
      defaultDate: [formatDate(Date.now(), 'yyyy-MM-dd')], // 默认选中今天
      measureInfo: null, // 量尺详情信息
      localCaseList: [], // 本地案例数据
      paramsCopy: null, // 基础数据备份
      measureInfoCopy: null, // 量尺数据备份
      showMoreForm: false // 展示更多表单
    }
  },
  computed: {
    // 关联客户名称
    customerShowData() {
      const info = this.measureInfo
      return `${info?.customerName ? info?.customerName + (info?.customerTel ? ' ' + info?.customerTel : '') : ''}`
    },
    // 定位地址
    locationAddress() {
      return this.measureInfo?.locationAddress || {}
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    async initData(query) {
      this.$showLoading()
      this.params.measureGaugeInfoId = query?.measuringId
      const dictTypeList = Object.keys(this.dictListMapData).filter((key) => {
        return key.indexOf('ROOT_MTDS') > -1
      })
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      dictTypeList.forEach((item) => {
        this.dictListMapData[item] = resData[item]
      })
      this.getMeasureInfo()
      await this.getInfo()
      this.$hideLoading()
    },
    showMsgTip() {
      uni.showModal({
        title: '',
        content: '每个量尺本只支持发送5条短信提醒',
        showCancel: false,
        confirmText: '我知道了',
        success: (res) => {
          return
        }
      })
    },
    // 关联客户
    chooseCustomer() {
      uni.$u.throttle(() => {
        this.buttonClickCollect('sale-tool-select-customer')
        this.$refs.addRecordConfirmRef.chooseCustomer('choose-customer-familyInfo')
      }, 50)
    },
    // 选择地址
    selectAddress(type) {
      uni.$u.throttle(async () => {
        this.buttonClickCollect('sale-tool-select-address')
        if (type === 'input' && this.locationAddress?.locationAddress) {
          return
        }
        const responseData = await chooseLocation()
        const { address, name, latitude, longitude } = responseData
        if (longitude && latitude) {
          this.buttonClickCollect('sale-tool-select-location', responseData)
          this.measureInfo.locationAddress = {
            locationAddress: `${address} - ${name}`,
            lng: longitude,
            lat: latitude,
            floorName: name,
            mapType: '2'
          }
          this.$refs.addRecordConfirmRef.setMeasureInfo(this.measureInfo, {
            config: {
              type: 'relative',
              content: '地址保存成功'
            },
            tipsIsShow: true
          })
        }
      }, 50)
    },
    async addRecordCallback(responseData) {
      if (responseData?.data) {
        await this.getMeasureInfo()
      }
    },
    // 获取量尺详情数据
    async getMeasureInfo() {
      const module = this.params.measureGaugeInfoId
      const { status, data } = await this.$http('measuring/measureInfo', { module }, { hasToast: false })
      if (!status) {
        // this.$Toast(message || '量尺数据获取失败')
        return
      }
      this.measureInfo = data
      this.measureInfoCopy = JSON.stringify(data)
      this.getLocalCaseList()
      // this.$forceUpdate()
    },
    async getInfo() {
      const { status, data, message } = await this.$http('measuring/getDetailByMeasureGaugeId', {
        measureGaugeId: this.params.measureGaugeInfoId
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      if (!data) {
        return
      }
      // params回显
      const params = this.$deepClone(this.params)
      Object.keys(params).forEach((key) => {
        if (data[key] || data[key] === 0) {
          params[key] = data[key]
        }
      })
      this.params = params
      this.paramsCopy = JSON.stringify(params)
    },
    // 选择日期回调
    pickerDateConfirm(data) {
      this.params.invitationTimeJson.invitationTime = data[0]
      this.defaultDate = data
      this.showPickerDate = false
    },
    async submitForm(isBack = true) {
      const params = deepClone(this.params)
      this.$showLoading()
      let api = 'measuring/measureFamilySave'
      if (params.id) {
        api = 'measuring/measureFamilyUpdate'
      }
      await this.buttonClickCollect('sale-tool-confirm', this.params)
      const { status, message } = await this.$http(api, params)
      if (!status) {
        this.$hideLoading()
        this.$Toast(message || '保存失败')
        return
      }
      uni.$emit('set-book-menu-edit', { index: 1, value: true })
      // 用于告知详情页面重新获取量尺数据
      uni.$emit('refresh-measuring-book')
      this.$Toast('保存成功')
      if (isBack) {
        setTimeout(() => {
          this.$back()
        }, 1500)
      }
    },
    // 获取本地案例列表数据
    async getLocalCaseList() {
      this.localCaseList = []
      const floorName = this.locationAddress?.floorName
      if (!floorName) {
        return
      }
      const params = {
        caseType: 'LOCAL_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [{ typeCode: 'bendiloupan', code: floorName }],
        orderBy: 'createTime',
        scope: 'org',
        marketCode: '',
        desc: true,
        upShelf: 'ONLINE',
        pageNo: 1,
        pageSize: 4
      }
      // 【ID1151795】新增定制柜类专区（原定制柜类专区改为“智能设计”新入口）
      params.tags.push({ typeCode: 'anlileixing', code: 'guileituijian' })
      this.$storage.setItem('LOCAL_CASE_TAGS_FROM_MEASURING', params.tags)
      const { status, data } = await this.$http('case/getCaseListV2', params)
      if (!status) {
        // this.$Toast(message || '数据获取失败')
        return
      }
      this.localCaseList = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          image: next.coverImg,
          businessType: this.caseType,
          scope: params.scope,
          biType: 'local-case'
        })
        return prev
      }, [])
    },
    customBack() {
      const dataIsChange = () => {
        let isChange = false
        if (!this.paramsCopy || !this.measureInfoCopy) {
          return isChange
        }
        const paramsStr = JSON.stringify(this.params)
        const measureInfoStr = JSON.stringify(this.measureInfo)
        if (paramsStr !== this.paramsCopy || measureInfoStr !== this.measureInfoCopy) {
          isChange = true
        }
        return isChange
      }
      if (dataIsChange()) {
        Modal({
          title: '温馨提示',
          content: '存在未保存的数据，是否保存？',
          cancelText: '不保存',
          confirmText: '保存',
          confirm: async () => {
            await this.$refs.addRecordConfirmRef.setMeasureInfo(this.measureInfo)
            await this.submitForm(false)
            this.$back()
          },
          cancel: () => {
            this.$back()
          }
        })
        return
      }
      this.$back()
    }
  },
  onLoad(query) {
    this.initData(query)
    uni.$on('choose-customer-familyInfo', (responseData) => {
      if (responseData?.selectDataList?.length) {
        setTimeout(() => {
          this.$refs.addRecordConfirmRef.setCustomerInfo(responseData, this.measureInfo)
        }, 500)
      }
    })
  },
  onUnload() {
    uni.$off('choose-customer-familyInfo')
  }
}
</script>
<style lang="scss" scoped>
.pages-measuring_family-info-form {
  /deep/ .u-radio__icon-wrap {
    margin-right: 4rpx;
  }
  padding-bottom: calc(constant(safe-area-inset-bottom) + 148rpx);
  /* 兼容 iOS < 11.2 */
  padding-bottom: calc(env(safe-area-inset-bottom) + 148rpx);
  /* 兼容 iOS >= 11.2 */
  .familyInfo-form {
    margin: 24rpx;
    padding: 0 24rpx 24rpx;
    background: #fff;
    box-sizing: border-box;
    border-radius: 16rpx;
  }
  .family-info__case {
    margin: 24rpx 0;
    padding: 24rpx;
    border-radius: 12rpx;
    background: #e9f1fc;
    .case-group__title {
      font-size: 26rpx;
      color: #333;
      font-weight: 400;
      padding-bottom: 24rpx;
    }
    .case-group__more {
      font-size: 26rpx;
      color: #333;
      font-weight: 400;
      text-align: center;
    }
  }
  .familyInfo-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 100rpx;
    background: #fff;
    z-index: 100;
    border-top: 1rpx solid #eaeaea;
    padding-top: 24rpx;
    padding-bottom: calc(constant(safe-area-inset-bottom) + 24rpx);
    /* 兼容 iOS < 11.2 */
    padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
    /* 兼容 iOS >= 11.2 */
    .btn {
      background: #4378ff;
      margin: 0 50rpx;
      border-radius: 50rpx;
      height: 100rpx;
      line-height: 100rpx;
      text-align: center;
      color: #fff;
    }
  }
  .collapse-panel {
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666;
    line-height: 48rpx;
    padding-top: 24rpx;
  }
}
</style>
