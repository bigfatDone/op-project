<template>
  <view class="package-comparison">
    <view class="op-flex op-flex-center package-comparison-float" id="scroll-container" v-if="houseArea || houseType || totalBudget">
      <view class="op-flex float-content">
        <view class="op-m-r-base" v-if="houseArea">{{ houseArea }}m²</view>
        <view class="op-m-r-base" v-if="houseType">{{ houseType }}</view>
        <view v-if="totalBudget">总预算{{ totalBudget }}w</view>
      </view>
    </view>
    <scroll-view class="scroll-panel" :style="{ height: scrollHeight }" scroll-y="true">
      <view class="package-comparison-head">
        <view class="package-comparison-title">
          <view class="op-flex-xy-center">
            <sl-image-custom
              :lazyLoad="true"
              :showError="false"
              :showLoading="false"
              :src="imageConfig.packageComparisonIcon1"
              bgColor="transparent"
              width="36rpx"
              height="36rpx"
              mode="widthFix"
            ></sl-image-custom>
            <text class="title">客户需求</text>
          </view>
          <view class="op-flex-xy-center" v-if="!isView && (params.customerId || params.potentialCustomerId)" @click="jumpToServiceInfo">
            <text class="detail">客户详情</text>
            <u-icon name="arrow-right" size="15" color="#AB8E74"></u-icon>
          </view>
        </view>
        <view class="package-comparison-head-btn">
          <view class="btn" @click="showServiceNeed">
            <text class="text">客户需求点击展开</text>
            <u-icon name="arrow-down-fill" size="10" color="#fff"></u-icon>
          </view>
        </view>
      </view>
      <view class="package-comparison-content">
        <view class="package-comparison-title">
          <view class="op-flex-xy-center">
            <sl-image-custom
              :lazyLoad="true"
              :showError="false"
              :showLoading="false"
              :src="imageConfig.packageComparisonIcon2"
              bgColor="transparent"
              width="36rpx"
              height="36rpx"
              mode="widthFix"
            ></sl-image-custom>
            <text class="title">套餐对比</text>
          </view>
          <view class="op-flex-xy-center" @click="jumpToDetail">
            <text class="detail">参数明细对比</text>
            <u-icon name="arrow-right" size="15" color="#AB8E74"></u-icon>
          </view>
        </view>
        <view class="package-comparison-content-tabs">
          <scroll-view scroll-x="true" class="scroll-view">
            <view v-for="(item, index) in tabsList" :key="index" class="tab" @click="tabsClick(index)">
              <view class="icon" @click.stop="tabsDelete(index, item.id)" v-if="!isView && item.id !== ouboliMarketPriceId">
                <u-icon name="close-circle" color="#81504f" size="15"></u-icon>
              </view>
              <view class="text" :class="{ active: tabsIndex === index }">{{ item.name }}</view>
              <view class="total">{{ compareListTotal[index] }}（元）</view>
            </view>
          </scroll-view>
        </view>
        <view class="package-comparison-content-table">
          <view class="table-head">
            <view style="width: 275rpx">项目</view>
            <view style="width: 166rpx">单价</view>
            <view style="width: 145rpx">{{ columnCode !== 'shichangjiajisuan' ? '超出' : '' }}数量</view>
            <view style="width: 164rpx">自动计算</view>
          </view>
          <template v-if="compareList.length">
            <view class="table-body" v-for="(item, index) in compareList[tabsIndex]['compareList']" :key="index">
              <view class="table-body-title" :style="{ backgroundColor: tableLeftColor[item.columnCode] }">{{ item.columnName }}</view>
              <view class="table-body-form">
                <view class="table-body-form-item" v-for="(items, indexs) in item.compareList" :key="indexs">
                  <view class="td" style="width: 203rpx">
                    {{ items.columnName }}{{ items.unitName ? `(${items.packageColumnNumber || 0}${items.unitName})` : '' }}
                  </view>
                  <view class="td" style="width: 166rpx">
                    <template v-if="isView || disabledObj[item.remark]['price']">
                      {{ items.price > 0 ? items.price : '-' }}
                    </template>
                    <template v-else>
                      <input
                        v-if="items.number > 0 || !disabledObj[item.remark]['number']"
                        class="input"
                        type="number"
                        inputAlign="center"
                        placeholder="输入单价"
                        fontSize="28rpx"
                        maxlength="5"
                        v-model="items.price"
                        :disabled="isView"
                        @input="onInput($event, index, indexs, 'price')"
                      />
                      <template v-else>-</template>
                    </template>
                  </view>
                  <view class="td" style="width: 145rpx">
                    <template v-if="isView || disabledObj[item.remark]['number']">
                      {{ items.number > 0 ? items.number : '-' }}
                    </template>
                    <template v-else>
                      <input
                        class="input"
                        type="number"
                        inputAlign="center"
                        placeholder="输入数量"
                        fontSize="28rpx"
                        maxlength="5"
                        v-model="items.number"
                        @input="onInput($event, index, indexs, 'number')"
                      />
                    </template>
                  </view>
                  <view class="td" style="width: 164rpx">
                    {{ items.number > 0 && items.price > 0 ? (items.number * items.price).toFixed(2) : '-' }}
                  </view>
                </view>
              </view>
            </view>
          </template>
          <view class="table-count" v-if="compareList.length">
            <view class="table-count-top" v-if="!isMarketPrice">
              <view>
                套餐
                <text class="number">{{ packagePrice }}（元）</text>
              </view>
              <view>
                超出&升级总计
                <text class="number">{{ exceedPrice }}（元）</text>
              </view>
            </view>
            <view class="table-count-top" v-if="!isMarketPrice">
              <view>
                基装总计
                <text class="number">{{ jizhuangPrice }}（元）</text>
              </view>
              <view>
                主材总计
                <text class="number">{{ zhucaiPrice }}（元）</text>
              </view>
            </view>
            <view class="table-count-bottom">
              合计
              <text class="number">{{ amount }}（元）</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <QuotationFooter :list="btnList" v-if="!isView" @handle="btnHandle"></QuotationFooter>
    <u-popup :show="showCategoryPopup" :safeAreaInsetBottom="false" mode="bottom" round="20">
      <view class="service-category-popup">
        <view class="service-category-popup-title">
          <view class="text">客户需求：</view>
          <view @click="hideServiceNeed"><u-icon name="close-circle-fill" color="#c4c4c4" size="20"></u-icon></view>
        </view>
        <scroll-view scroll-y="true" style="height: calc(100vh - 346rpx)">
          <view class="op-flex op-flex-column demand-content">
            <view class="op-flex">
              <view class="demand-content-title">房屋面积</view>
              <view class="op-flex demand-content-input">
                <u-input
                  type="number"
                  v-model="houseArea"
                  placeholder="请输入房屋面积"
                  border="none"
                  :clearable="clearable"
                  input-align="right"
                  fontSize="13px"
                  maxlength="11"
                  @change="floatInputchange($event, 'houseArea')"
                ></u-input>
                <view class="op-m-l-10">m²</view>
              </view>
            </view>
            <view class="op-flex" @click="onClickArrowRight">
              <view class="demand-content-title">房屋户型</view>
              <view class="op-flex op-flex-end demand-content-input">
                <view class="houce-space-content" v-if="!houseType">请选择房屋户型</view>
                <view class="houce-space-content-active" v-else>{{ houseType }}</view>
                <view class="op-m-l-10" @click="onClickArrowRight">
                  <u-icon name="arrow-right" size="28rpx"></u-icon>
                </view>
              </view>
            </view>
            <view class="op-flex">
              <view class="demand-content-title">总预算</view>
              <view class="op-flex demand-content-input">
                <u-input
                  type="number"
                  v-model="totalBudget"
                  placeholder="请输入总预算"
                  border="none"
                  :clearable="clearable"
                  input-align="right"
                  fontSize="13px"
                  maxlength="11"
                  @change="floatInputchange($event, 'totalBudget')"
                ></u-input>
                <view class="op-m-l-10">万元</view>
              </view>
            </view>
          </view>
          <SelectCategory ref="SelectCategory" :totalBudget="totalBudget" :disabled="isView" @save="saveQuotation(false)"></SelectCategory>
        </scroll-view>
        <view class="service-category-popup-footer">
          <view class="btn op-m-r-20" @click="hideServiceNeed">关闭</view>
          <view class="btn" @click="saveQuotation(true)" v-if="!isView">保存</view>
        </view>
      </view>
    </u-popup>
    <SavePlan ref="SavePlan" @confirm="savePlanConfirm"></SavePlan>
    <u-picker
      :show="showHouseType"
      :columns="houseTypeList"
      keyName="label"
      @confirm="changeHouseType"
      :closeOnClickOverlay="true"
      @close="showHouseType = false"
      @cancel="showHouseType = false"
    ></u-picker>
  </view>
</template>

<script>
// 套餐对比
import SelectCategory from '@/pages-price-package/ouboli/components/SelectCategory.vue'
import QuotationFooter from '../components/QuotationFooter.vue'
import SavePlan from '../components/SavePlan.vue'
import { imageConfig, ouboliMarketPriceId } from '@/pages-price-package/static/config'
import { deepClone } from '@/utils/tools'
export default {
  components: { SelectCategory, QuotationFooter, SavePlan },
  data() {
    return {
      imageConfig,
      ouboliMarketPriceId,
      btnList: [
        { text: '添加对比套餐', type: 'add' },
        { text: '保存客户方案', type: 'save' }
      ],
      planId: '',
      newPackageIdList: [],
      delPackageIdList: [],
      showCategoryPopup: false,
      compareList: [],
      tabsIndex: 0,
      tabsList: [],
      columnCode: '',
      tableLeftColor: {
        jizhuang: '#fbdbde',
        changguizhucai: '#fff2ca',
        qitazhucai: '#fff2ca',
        chugui: '#d9e1f4',
        yigui: '#d9e1f4',
        mumen: '#d9e1f4',
        huqiang: '#d9e1f4',
        weiyu: '#d9e1f4',
        jiaju: '#d9e1f4',
        dianqi: '#d9e1f4',
        qita: '#d9e1f4',
        chuguishengji: '#d9e1f4',
        yiguishengji: '#d9e1f4',
        jiajushegnji: '#d9e1f4'
      },
      disabledObj: {
        duibi: {
          price: false,
          number: true
        },
        zidingyi: {
          price: true,
          number: true
        },
        shoutian: {
          price: false,
          number: false
        },
        kehuxuqiu: {
          price: true,
          number: true
        }
      },
      params: {
        id: '',
        programmeName: '全案报价',
        customerName: '',
        phone: '',
        customerId: '',
        serviceId: '',
        potentialCustomerId: '',
        compareList: [],
        delColumnPackageIds: []
      },
      serviceNoData: null,
      type: 'add',
      packageWrite: [], //与套餐列表下标一致，用于控制是否切换过套餐tabs
      scrollHeight: `calc(100vh - 146rpx)`,
      houseArea: null,
      houseType: '',
      totalBudget: null,
      showHouseType: false,
      houseTypeList: []
    }
  },
  computed: {
    isView() {
      return this.type === 'view'
    },
    isMarketPrice() {
      return this.compareList.length && this.compareList[this.tabsIndex]['columnPackageId'] === ouboliMarketPriceId
    },
    // 套餐价格
    packagePrice() {
      return this.compareList.length && this.compareList[this.tabsIndex]['columnPackagePrice']
        ? this.compareList[this.tabsIndex]['columnPackagePrice'].toFixed(2)
        : 0
    },
    // 超出价格
    exceedPrice() {
      if (!this.compareList.length) {
        return 0
      }
      let amount = 0
      this.compareList[this.tabsIndex]['compareList'].forEach((item) => {
        item.compareList.forEach((items) => {
          if (+items.price > 0) {
            amount += +items.number > 0 && +items.price > 0 ? +items.number * +items.price : 0
          }
        })
      })
      return amount ? amount.toFixed(2) : 0
    },
    jizhuangPrice() {
      if (!this.compareList.length) {
        return 0
      }
      let amount = 0
      this.compareList[this.tabsIndex]['compareList'].forEach((item) => {
        if (item.columnCode === 'jizhuang') {
          item.compareList.forEach((items) => {
            if (+items.price > 0) {
              amount += +items.number > 0 && +items.price > 0 ? +items.number * +items.price : 0
            }
          })
        }
      })
      return amount
    },
    zhucaiPrice() {
      if (!this.compareList.length) {
        return 0
      }
      let amount = 0
      this.compareList[this.tabsIndex]['compareList'].forEach((item) => {
        if (item.columnCode.indexOf('zhucai') > -1) {
          item.compareList.forEach((items) => {
            if (+items.price > 0) {
              amount += +items.number > 0 && +items.price > 0 ? +items.number * +items.price : 0
            }
          })
        }
      })
      return amount
    },
    // 合计价格
    amount() {
      return this.isMarketPrice ? this.exceedPrice : (+this.packagePrice + +this.exceedPrice).toFixed(2)
    },
    compareListTotal() {
      const list = []
      this.compareList.forEach((item1) => {
        let total = 0
        item1.compareList.forEach((item2) => {
          item2.compareList.forEach((item3) => {
            total += +item3.number > 0 && +item3.price > 0 ? item3.number * +item3.price : 0
          })
        })
        total += item1.columnPackagePrice
        list.push(total)
      })
      return list
    }
  },
  methods: {
    async initData() {
      this.compareList = []
      this.getHouseTypeList()
      await this.getDuotationPlanById()
      await this.getPlanData()
      await this.getBudgetDemandByPlanId()
    },
    async getBudgetDemandByPlanId() {
      const { status, data, message } = await this.$http('pricePackage/quotationBudgetDemandByPlanId', { planId: this.planId })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.demandId = data.id
      this.houseArea = data?.area
      this.houseType = data?.houseType
      this.totalBudget = data?.budget
    },
    async getDuotationPlanById() {
      const { status, data, message } = await this.$http('pricePackage/quotationPlanById', { id: this.planId })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.params.programmeName = data.programmeName
      this.params.customerName = data.customerName
      this.params.customerId = data.customerId
      this.params.serviceId = data.serviceId
      this.params.phone = data.phone
      this.params.potentialCustomerId = data.potentialCustomerId
      this.params.id = data.id
      if (!data.columnPackagePidList.length) {
        this.newPackageIdList.push(ouboliMarketPriceId)
      }
    },
    async getPlanData() {
      this.tabsList = []
      this.packageWrite = []
      this.tabsIndex = 0
      const params = {
        quotationPackageType: 'oboli',
        planId: this.planId,
        newPackageIdList: this.newPackageIdList.length ? this.newPackageIdList : [],
        delPackageIdList: this.delPackageIdList.length ? this.delPackageIdList : []
      }
      const { status, data } = await this.$http('pricePackage/listByPlanId', params, { loading: '数据加载中...' })
      if (!status) {
        this.$Toast('数据获取失败')
        return
      }
      // 排序-把市场价计算排到最后
      let marketPriceObj = null
      const noMarketPriceList = data.filter((item) => {
        if (item.columnPackageId === ouboliMarketPriceId) {
          marketPriceObj = item
        }
        return item.columnPackageId !== ouboliMarketPriceId
      })
      const newData = noMarketPriceList
      if (marketPriceObj) {
        newData.push(marketPriceObj)
      }
      this.tabsList = newData.map((item) => {
        const newItem = {
          name: item.columnName,
          id: item.columnPackageId,
          code: item.columnCode
        }
        return newItem
      })
      this.compareList = newData.map((item, index) => {
        let white = false
        // 回显数据的时候就算有一项已填都把此菜单置为true,则切换套餐tabs时不覆盖数据
        item.compareList.forEach((item1) => {
          item1.compareList.forEach((item2) => {
            if (item2.number || item2.price) {
              white = true
            }
          })
        })
        this.packageWrite.push(white)
        return item
      })
    },
    onInput(e, index, indexs, key) {
      this.$nextTick(() => {
        /* // 限制只能输入一个.和2位小数
        let text = e.target.value.match(/^[\d|0]*(\.?\d{0,2})/g)[0] || ''
        // 当只输入.的时候前面补0
        if (text === '.') {
          this.compareList[this.tabsIndex]['compareList'][index]['compareList'][indexs][key] = '0.'
        } */
        // 限制只能输入一个.和2位小数
        let text = e.target.value.replace('.', '')
        // 当只输入.的时候前面补0
        // 不能是01，02等0开头的值
        if (text.length === 2 && text.indexOf('.') < 0 && text[0] === '0') {
          text = text[1]
        }
        if (text === '0.00') {
          text = '0'
        }
        //this.compareList[this.tabsIndex]['compareList'][index]['compareList'][indexs][key] = text
        this.compareList.forEach((item) => {
          item.compareList[index]['compareList'][indexs][key] = text
        })
      })
    },
    async saveQuotation(close) {
      if (this.isView) {
        return
      }
      // 保存报价方案
      await this.savePlan(false)
      // 保存客户需求
      await this.savaBudgetDemand()
      const planData = this.$refs.SelectCategory.returnData()
      const params = {
        quotationType: 'oboli',
        planId: this.planId,
        itemList: []
      }
      planData.forEach((item) => {
        item.children.forEach((items) => {
          params.itemList.push({
            columnId: items.id,
            unit: items.columnOptionValue.unit,
            number: items.columnOptionValue.number,
            price: items.columnOptionValue.price,
            name: items.name || ''
          })
        })
      })
      const { status } = await this.$http('pricePackage/quotationDemandSave', params)
      if (!status) {
        this.$Toast('方案保存失败')
        return
      }
      if (close) {
        this.showCategoryPopup = false
      }
      this.changeScrollStatus(false)
      this.initData()
    },
    // 修改客户需求
    async savaBudgetDemand() {
      const params = {
        id: this.demandId,
        planId: this.planId,
        area: +this.houseArea,
        houseType: this.houseType,
        budget: +this.totalBudget
      }
      const { status, data, message } = await this.$http('pricePackage/quotationBudgetDemandSave', params)
      if (!status) {
        this.$Toast(message || '客户需求保存失败')
      }
    },
    // 保存方案弹窗确认操作
    savePlanConfirm(data) {
      Object.keys(data).forEach((key) => {
        this.params[key] = data[key]
      })
      this.savePlan(true)
    },
    async savePlan(jump = false) {
      const params = deepClone(this.params)
      params.compareList = this.compareList.map((item, index) => {
        let overPrice = 0
        item.compareList.forEach((item1) => {
          item1.compareList.forEach((item2) => {
            if (item2.price > 0) {
              overPrice += +item2.number * +item2.price
            }
          })
        })
        item.overPrice = overPrice
        item.serialNo = index + 1
        return item
      })
      const { status } = await this.$http('pricePackage/quotationPlanUpdate', params, { loading: '数据保存中...', mask: true })
      if (!status) {
        this.$Toast('数据获取失败')
        return
      }
      this.$Toast('保存成功')
      if (jump) {
        if (this.type === 'edit') {
          uni.$emit('updateMyQuotationPlanData')
          uni.navigateBack()
        } else {
          this.$jumpTo({
            name: 'ouboli-my-quotation-plan',
            params: {},
            type: 'redirectTo'
          })
        }
      }
    },
    getComparList() {},
    async btnHandle(item) {
      if (item.type === 'save') {
        this.$refs.SavePlan.show(this.params)
      } else {
        uni.$off('updatePackage')
        uni.$on('updatePackage', (res) => {
          this.newPackageIdList = res.newPackageIdList
          this.delPackageIdList = res.delPackageIdList
          this.params.delColumnPackageIds = res.delPackageIdList || []
          this.getPlanData()
        })
        await this.savePlan()
        this.$jumpTo({ name: 'ouboli-comparison-package', params: { planId: this.planId, type: 'edit' } })
      }
    },
    changeScrollStatus(status) {
      wx.setPageStyle({
        style: {
          overflow: status ? 'hidden' : 'unset'
        }
      })
    },
    showServiceNeed() {
      this.showCategoryPopup = true
      this.$refs.SelectCategory && this.$refs.SelectCategory.initData(this.planId)
      this.changeScrollStatus(true)
    },
    hideServiceNeed() {
      this.showCategoryPopup = false
      this.changeScrollStatus(false)
    },
    tabsClick(index) {
      this.columnCode = this.tabsList[index]['code']
      if (this.isView) {
        this.tabsIndex = index
        return
      }
      // 市场价计算的前后切换不填数据
      if (
        this.compareList[index]['columnPackageId'] === ouboliMarketPriceId ||
        this.compareList[this.tabsIndex]['columnPackageId'] === ouboliMarketPriceId
      ) {
        this.packageWrite[index] = true
        this.tabsIndex = index
      }
      // 控制填写套餐数据
      if (!this.packageWrite[index]) {
        let write = false
        // 把this.tabsIndex的数据填到index里
        this.$nextTick(() => {
          // 原始数据
          const compareList = deepClone(this.compareList[this.tabsIndex]['compareList'])
          // 需覆盖的数据
          const newCompareList = deepClone(this.compareList[index]['compareList'])
          compareList.forEach((item1, index1) => {
            item1.compareList.forEach((item2, index2) => {
              newCompareList[index1]['compareList'][index2]['number'] = item2.number
              newCompareList[index1]['compareList'][index2]['price'] = item2.price
              if (item2.number || item2.price) {
                write = true
              }
            })
          })
          this.$set(this.compareList[index], 'compareList', newCompareList)
          this.packageWrite[this.tabsIndex] = write
          this.packageWrite[index] = write
          this.tabsIndex = index
        })
      } else {
        this.$nextTick(() => {
          this.tabsIndex = index
        })
      }
    },
    tabsDelete(index, id) {
      if (this.tabsIndex > 0 && this.tabsIndex === index) {
        this.tabsIndex = index - 1
      }
      if (!this.params.delColumnPackageIds.includes(id)) {
        this.params.delColumnPackageIds.push(id)
      }

      this.tabsList.splice(index, 1)
      this.compareList.splice(index, 1)
    },
    jumpToServiceInfo() {
      let routeName = 'customer-info'
      let params = {
        customerId: this.params.customerId,
        serviceId: this.params.serviceId
      }
      if (this.params.potentialCustomerId) {
        routeName = 'potential-info'
        params = { potentialCustomerId: this.params.potentialCustomerId }
      }
      this.$jumpTo({
        name: routeName,
        params
      })
    },
    async jumpToDetail() {
      await this.savePlan()
      const packageIdList = this.compareList
        .map((item) => {
          return item.columnPackageId
        })
        .filter((item) => item !== ouboliMarketPriceId)
      uni.setStorageSync('packageIdList', packageIdList)
      this.$jumpTo({
        name: 'ouboli-parameter-comparison',
        params: {
          planId: this.planId,
          packageIdList: packageIdList,
          houseArea: this.houseArea,
          houseType: this.houseType,
          totalBudget: this.totalBudget
        }
      })
      setTimeout(() => {
        this.initData()
      }, 500)
    },
    // 初始化滚动组件高度
    async setScollTop() {
      const caseScrollList = await this.$u.getRect('#scroll-container')
      this.scrollHeight = `calc(100vh - ${caseScrollList.bottom}px - 146rpx)`
    },
    onClickArrowRight() {
      this.showHouseType = true
    },
    async getHouseTypeList() {
      this.houseTypeList = [
        Array.from({ length: 6 }, (_, i) => `${i}室`),
        Array.from({ length: 6 }, (_, i) => `${i}厅`),
        Array.from({ length: 6 }, (_, i) => `${i}厨`),
        Array.from({ length: 6 }, (_, i) => `${i}卫`),
        Array.from({ length: 6 }, (_, i) => `${i}阳台`)
      ]
    },
    changeHouseType(value) {
      this.houseType = value.value.join('')
      this.showHouseType = false
    },
    floatInputchange(e, typeValue) {
      const val = e
      this.$nextTick(() => {
        // 限制只能输入一个.和2位小数
        let text = val.match(/^[\d|0]*(\.?\d{0,2})/g)[0] || ''
        // 当只输入.的时候前面补0
        if (text === '.') {
          text = '0.'
        }
        // 不能是01，02等0开头的值
        if (text.length === 2 && text.indexOf('.') < 0 && text[0] === '0') {
          text = text[1]
        }
        if (text === '0.00') {
          text = '0.01'
        }
        if (typeValue === 'houseArea') {
          this.houseArea = text
        } else if (typeValue === 'totalBudget') {
          this.totalBudget = text
        }
      })
    }
  },
  onLoad(query) {
    this.type = query?.type || 'add'
    this.planId = query?.planId
    this.params.id = query?.planId
    this.newPackageIdList = query?.newPackageIdList ? query.newPackageIdList.split(',') : []
    this.delPackageIdList = query?.delPackageIdList ? query.delPackageIdList.split(',') : []
    this.params.delColumnPackageIds = query?.delPackageIdList ? query?.delPackageIdList.split(',') : []
    this.setScollTop()
    this.initData()
  },
  onUnload() {
    uni.$off('updatePackage')
  }
}
</script>

<style lang="scss" scoped>
.package-comparison {
  .scroll-panel {
    padding-bottom: 146rpx;
  }
  .package-comparison-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 36rpx 36rpx 20rpx 24rpx;
    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
      margin-left: 12rpx;
    }
    .detail {
      font-size: 28rpx;
      font-weight: 400;
      color: #ab8e74;
      margin-right: 10rpx;
    }
  }

  .package-comparison-float {
    background: #fff;
    padding-bottom: 10rpx;
    .float-content {
      border-style: solid;
      border-width: 2px;
      border-color: transparent;
      border-bottom-color: #f2f2f2;
      border-left-color: #f2f2f2;
      border-right-color: #f2f2f2;
      border-radius: 10rpx;
      padding: 5rpx 30rpx;
      .float-content-label {
        font-size: 28rpx;
      }
    }
  }

  .package-comparison-head {
    /* margin-top: 16rpx; */
    background: #fff;
    padding-bottom: 32rpx;
    .package-comparison-head-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      .btn {
        width: 410rpx;
        height: 74rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #ab8e74;
        border-radius: 40rpx;
      }
      .text {
        color: #fff;
        font-size: 28rpx;
        font-weight: 400;
        margin-right: 6rpx;
      }
    }
  }

  .package-comparison-content {
    margin-top: 16rpx;
    background: #fff;
    .package-comparison-content-tabs {
      .scroll-view {
        width: 100%;
        display: flex;
        align-items: center;
        white-space: nowrap;
        padding: 10rpx 0 0 0;
        box-sizing: border-box;
      }
      .tab {
        display: inline-block;
        padding: 20rpx 60rpx;
        position: relative;
      }
      .icon {
        position: absolute;
        top: 0;
        right: 20rpx;
      }
      .text {
        font-size: 34rpx;
        font-weight: 400;
        padding-bottom: 20rpx;
        border-bottom: 4rpx solid #fff;
      }
      .active {
        border-bottom: 4rpx solid #81504f;
        color: #81504f;
      }
      .total {
        width: calc(100% - 10rpx);
        background: #ab8e74;
        padding: 6px;
        color: #fff;
        text-align: center;
        border-bottom-left-radius: 10rpx;
        border-bottom-right-radius: 10rpx;
        box-sizing: border-box;
        margin-left: 5rpx;
      }
    }
  }
  .package-comparison-content-table {
    .table-head {
      background: #81504f;
      color: #fff;
      border-top-left-radius: 20rpx;
      border-top-right-radius: 20rpx;
      overflow: hidden;
      height: 94rpx;
      display: flex;
      align-items: center;
      text-align: center;
      font-size: 30rpx;
    }
    .table-body {
      display: flex;
      .table-body-title {
        width: 72rpx;
        writing-mode: vertical-lr;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #bfac9a;
        color: #333;
      }
      .table-body-form-item {
        display: flex;
        height: 100rpx;
        .td {
          font-size: 28rpx;
          box-sizing: border-box;
          padding: 0 10rpx;
          border-right: 1rpx solid #d8d8d8;
          border-bottom: 1rpx solid #d8d8d8;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .input {
          padding: 10rpx 0;
          font-size: 28rpx;
          text-align: center;
          border-radius: 10rpx;
          border: 1rpx solid #ccc;
        }
      }
    }
    .table-count {
      font-size: 28rpx;
      padding: 36rpx;
      .table-count-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 36rpx;
      }
      .table-count-bottom {
        text-align: right;
      }
      .number {
        color: #ab8e74;
        font-weight: 600;
        margin-left: 20rpx;
      }
    }
  }
  .service-category-popup {
    .service-category-popup-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 32rpx 24rpx;
      .text {
        font-size: 32rpx;
        font-weight: 600;
        color: #333;
      }
    }
    .service-category-popup-footer {
      width: 100%;
      height: 146rpx;
      background: #fff;
      padding: 24rpx 48rpx;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: space-around;
      .btn {
        flex: 1;
        height: 94rpx;
        line-height: 94rpx;
        text-align: center;
        background: #ab8e74;
        font-size: 32rpx;
        font-weight: 500;
        color: #fff;
        border-radius: 50rpx;
      }
    }
  }
}
.demand-content {
  padding: 16rpx 34rpx;
  .demand-content-title {
    width: 100%;
    padding: 10rpx 0;
    width: 150rpx;
    font-size: 28rpx;
  }
  .demand-content-input {
    width: 100%;
    text-align: right;
    flex: 1;
    font-size: 26rpx;
    align-items: center;
    .houce-space-content {
      color: #c0c4cc;
      font-size: 26rpx;
      text-align: right;
    }
    .houce-space-content-active {
      color: #303133;
      font-size: 26rpx;
      text-align: right;
    }
  }
}
</style>
