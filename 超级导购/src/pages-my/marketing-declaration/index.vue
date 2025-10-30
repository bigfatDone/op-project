<template>
  <view class="safe-padding-bottom pages-my__marketing-declaration" :style="bgStyle">
    <u-navbar title=" " :fixed="true" :placeholder="true" leftIconColor="white" bgColor="#ffffff00" @leftClick="leftClick"></u-navbar>
    <view class="declaration-content" :style="{ 'padding-bottom': type === 'view' ? '24rpx' : '138rpx' }">
      <view class="op-p-l-30" v-if="belongClassifyList.length > 1">
        <u-tabs
          :list="belongClassifyList"
          @click="clickTab"
          lineColor="white"
          :activeStyle="{ color: '#FFFFFF', fontWeight: '500' }"
          :inactiveStyle="{ color: 'rgba(255, 255, 255, 0.68)', fontWeight: '400' }"
        ></u-tabs>
      </view>
      <view class="op-bg-fff op-m-lg card-content" v-if="belongClassifyList.length">
        <u-form ref="formRef" labelPosition="left" labelWidth="100" :model="declarationForm" :labelStyle="fontStyle">
          <view v-for="(classify, index) in belongClassifyList" :key="index">
            <template v-if="classify.code === currentClassifyCode">
              <u-form-item
                v-for="(item, itemIndex) in classify.children"
                :key="itemIndex"
                :label="item.label"
                :borderBottom="itemIndex < classify.children.length - 1"
              >
                <u-input
                  v-model="item.num"
                  :disabled="type === 'view'"
                  @change="numInput(index, itemIndex, item)"
                  type="number"
                  maxlength="3"
                  placeholder="0"
                  inputAlign="right"
                  border="none"
                  :suffixIcon="item.label === '品质套餐' ? '套' : '单'"
                  :customStyle="fontStyle"
                  :placeholderStyle="placeholderStyle"
                  :suffixIconStyle="suffixIconStyle"
                ></u-input>
              </u-form-item>
            </template>
          </view>
        </u-form>
      </view>
      <view class="op-bg-fff op-m-lg card-content">
        <u-form ref="otherInfoRef" labelPosition="left" labelWidth="100" :model="declarationForm" :labelStyle="fontStyle">
          <u-form-item label="商场编码" borderBottom>
            <view class="op-width-100">
              <view class="op-right text-style">{{ declarationForm.orgNo || '' }}</view>
            </view>
          </u-form-item>
          <u-form-item label="商场名称" borderBottom>
            <view class="op-width-100">
              <view class="op-right text-style">{{ declarationForm.orgName || '' }}</view>
            </view>
          </u-form-item>
          <u-form-item label="门店名称" borderBottom :required="isEditShop">
            <view class="op-width-100">
              <view class="op-right text-style">
                {{ declarationForm.shopName || '' }}
                <text class="op-font-sm op-color-main op-m-l-10" v-if="isEditShop" @click="selectShop">选择门店</text>
              </view>
            </view>
          </u-form-item>
          <u-form-item label="上报日期" borderBottom>
            <view class="op-width-100">
              <view class="op-right text-style">
                {{ declarationForm.createDt ? $u.timeFormat(declarationForm.createDt, 'yyyy-mm-dd') : '' }}
              </view>
            </view>
          </u-form-item>
          <u-form-item label="上报人">
            <view class="op-width-100">
              <view class="op-right text-style">{{ declarationForm.creator || '' }}</view>
            </view>
          </u-form-item>
        </u-form>
      </view>
    </view>

    <view class="footer-button" v-if="type === 'create'">
      <view class="footer-button-content">
        <view class="view-button" @click="viewRecords">查看报单记录</view>
        <view class="submit-button" @click="submitForm">提交报单</view>
      </view>
    </view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
import { objectToStyle, btnCollector } from '@/utils/tools.js'

const fontStyle = {
  'font-size': '32rpx',
  'font-weight': '400',
  color: '#333'
}
export default {
  data() {
    return {
      imgSrc: `${env.ossUrl}/MTDS/sale-tool-frontend/images/marketing-declaration/declaration_bg.png`,
      detailId: '', //详情id
      type: 'create',
      currentAccountClassify: [],
      declarationForm: {
        id: '',
        orgNo: '',
        orgName: '',
        orgId: '',
        shopName: '',
        shopId: '',
        appointmentOrderNum: '', //报单服务单数
        createDt: '',
        creator: '',
        creatorId: '',
        targetList: []
      },
      // 判断是否能修改门店 初始化的时候判定 不存在门店则可以修改
      isEditShop: false,
      belongClassifyList: [],
      currentClassifyCode: 'OP-CG0', // current tab
      fontStyle: {
        ...fontStyle
      },
      placeholderStyle: {
        ...fontStyle,
        color: '#ccc'
      },
      suffixIconStyle: {
        ...fontStyle,
        'padding-left': '20rpx'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    bgStyle() {
      return objectToStyle({
        backgroundImage: `url('${env.ossUrl}/MTDS/sale-tool-frontend/images/marketing-declaration/declaration_bg.png')`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: '100% auto'
      })
    }
  },
  methods: {
    async initScroll() {
      this.isEditShop = !this.userInfo?.shopId && this.type === 'create'
      if (this.userInfo?.shopId) {
        await this.getPhysicalShopInfo()
      } else {
        await this.getMarketClassify()
      }

      if (this.type === 'create') {
        await this.initTabs()
        for (const key in this.declarationForm) {
          if (key in this.userInfo) {
            this.declarationForm[key] = this.userInfo[key]
          }
        }
        this.declarationForm.id = ''
        this.declarationForm.creatorId = this.userInfo?.id
        this.declarationForm.creator = this.userInfo?.name
        this.declarationForm.createDt = new Date().getTime()
      } else if (this.type === 'view') {
        await this.getDetail()
      }
      this.currentClassifyCode = this.belongClassifyList.length ? this.belongClassifyList[0].code : ''
    },
    // 获取实体门店事业线
    async getPhysicalShopInfo() {
      const { status, data } = await this.$http('common/getShopPhysicalInfoVoByFictitiousId', {
        fictitiousId: this.userInfo?.shopId,
        brand: '',
        category: ''
      })
      if (!status || !data) {
        return
      }
      this.currentAccountClassify = data.map((item) => item.belongMarketClassify)
    },
    // 获取商场事业线
    async getMarketClassify() {
      const { status, data } = await this.$http('common/selectOrgBelongMarketClassifyListByOrgId', { orgId: this.userInfo?.orgId })
      if (!status) {
        return
      }
      this.currentAccountClassify = data.map((item) => item.orgBelongMarketClassify)
    },
    async initTabs() {
      // 初始化事业线tab
      this.belongClassifyList = []
      if (this.currentAccountClassify.length && this.currentAccountClassify.includes('OP-CG0')) {
        this.belongClassifyList.push({
          name: '第二事业部',
          code: 'OP-CG0',
          children: this.type === 'create' ? await this.getClassifyDeclarationType('OP-CG0') : []
        })
      }
      if (this.currentAccountClassify.length && this.currentAccountClassify.includes('OB-OBL1')) {
        this.belongClassifyList.push({
          name: '欧铂丽',
          code: 'OB-OBL1',
          children: this.type === 'create' ? await this.getClassifyDeclarationType('OB-OBL1') : []
        })
      }
    },
    async getClassifyDeclarationType(type) {
      const { status, data } = await this.$http('common/getDictExtendListByConToPost', {
        dictType: 'ROOT_MTDS_promotion_order_type',
        dictBelongMarketClassify: type || ''
      })
      if (!status) {
        return false
      }
      const list = data.map((item) => {
        return {
          label: item.label,
          type: item.value,
          num: ''
        }
      })
      return list
    },
    async getDetail() {
      if (!this.detailId) {
        return uni.showToast({ title: '未检测到报单id', icon: 'none', duration: 3000 })
      }
      const { status, message, data } = await this.$http('marketingDeclaration/declarationDetail', { id: this.detailId })
      if (!status) {
        return uni.showToast({ title: message, icon: 'none', duration: 3000 })
      }
      for (const key in this.declarationForm) {
        this.declarationForm[key] = data[key]
      }
      this.belongClassifyList = []
      if (this.currentAccountClassify.length && this.currentAccountClassify.includes('OP-CG0')) {
        this.belongClassifyList.push({
          name: '第二事业部',
          code: 'OP-CG0',
          children: []
        })
      }
      if (this.currentAccountClassify.length && this.currentAccountClassify.includes('OB-OBL1')) {
        this.belongClassifyList.push({
          name: '欧铂丽',
          code: 'OB-OBL1',
          children: []
        })
      }
      data.targetList.forEach((item) => {
        this.belongClassifyList.forEach((classify, index) => {
          if (!(item.type === 'pinZhiTaoCan') && item.type.indexOf('TaoCan') > -1 && classify.code === 'OB-OBL1') {
            this.belongClassifyList[index].children.push({ type: item.type, label: item.typeText, num: item.num })
          }
          if ((item.type === 'pinZhiTaoCan' || item.type.indexOf('TaoCan') === -1) && classify.code === 'OP-CG0') {
            this.belongClassifyList[index].children.push({ type: item.type, label: item.typeText, num: item.num })
          }
        })
      })
      this.belongClassifyList.forEach((item, index) => {
        if (!item.children.length) {
          this.belongClassifyList.splice(index, 1)
        }
      })
      console.log('belongClassifyList', JSON.parse(JSON.stringify(this.belongClassifyList)))
    },
    leftClick() {
      this.$back()
    },
    clickTab(e) {
      this.currentClassifyCode = e.code
    },
    numInput(index, itemIndex, item) {
      this.$nextTick(() => {
        this.belongClassifyList[index].children[itemIndex].num = item.num.replace(/^0|[^0-9]/g, '')
      })
    },
    selectShop() {
      if (this.type === 'view') {
        return
      }
      this.$jumpTo({ name: 'choose-shop', params: { callback: 'selectShopCallback', single: 'yes' } })
    },
    // 选择门店回调
    selectShopCallback(e) {
      const list = e.map((x) => ({ id: x.shopId, name: x.shopName }))
      this.declarationForm.shopId = list[0].id
      this.declarationForm.shopName = list[0].name
    },
    submitForm() {
      if (!this.currentAccountClassify.length) {
        return uni.showToast({ title: '抱歉，暂不支持报单', icon: 'none', duration: 3000 })
      }
      if (!this.declarationForm.shopId) {
        return uni.showToast({ title: '请选择门店', icon: 'none', duration: 3000 })
      }
      this.declarationForm.targetList = []
      this.belongClassifyList.forEach((item) => {
        this.declarationForm.targetList.push(...item.children)
      })
      const params = this.declarationForm
      params.targetList = this.declarationForm.targetList.map((item) => ({ type: item.type, num: Number(item.num) }))
      params.appointmentOrderNum = params.targetList.reduce((prev, cur) => {
        prev += cur.num
        return prev
      }, 0)

      uni.showModal({
        title: '温馨提示',
        content: '报单数据一旦提交，不能更改，请慎重确认提交',
        // content: '请核对报单数再提交，提交后无法修改及删除。',
        showCancel: true,
        success: async (res) => {
          if (res && res.confirm) {
            await btnCollector('sale-tool-marketing-declaration')
            const { status, message } = await this.$http('marketingDeclaration/saveDeclaration', params)
            if (!status) {
              uni.showToast({ title: message, icon: 'none', duration: 3000 })
              return false
            }
            uni.showToast({ title: '操作成功', icon: 'none', duration: 3000 })
            setTimeout(() => {
              this.initScroll()
            }, 2000)
          }
        }
      })
    },
    viewRecords() {
      this.$jumpTo({ name: 'declaration-records' })
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.type = query.type || 'create'
    this.detailId = query.id || ''
    uni.$on('selectShopCallback', this.selectShopCallback)
    this.initScroll()
  },
  onUnload() {
    uni.$on('selectShopCallback', this.selectShopCallback)
  }
}
</script>
<style lang="scss" scoped>
.pages-my__marketing-declaration {
  .declaration-content {
    padding-bottom: 138rpx;
    padding-top: 366rpx;

    .card-content {
      padding: 20rpx 24rpx;
      border-radius: 15rpx;
    }
  }
  .text-style {
    font-size: 32rpx;
    font-weight: 400;
    color: #333;
  }
  .footer-button {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 3;
    &-content {
      height: 90rpx;
      padding: 24rpx;
      display: flex;
      align-items: center;
      justify-content: space-around;
    }
    .submit-button,
    .view-button {
      flex: 1;
      border-radius: 8rpx;
      line-height: 90rpx;
      font-size: 32rpx;
      font-weight: 400;
      text-align: center;
      background-color: #fff;
      color: #333;
      border: 1px solid #e5e5e5;
    }
    .view-button {
      margin-right: 24rpx;
    }
    .submit-button {
      background-color: #4378ff;
      color: #fff;
      border: 1px solid #4378ff;
    }
  }
}
</style>
