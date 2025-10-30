<template>
  <u-popup :show="showPopup" mode="right" width="100%">
    <view class="house-infomation">
      <u-form v-model="params">
        <u-form-item label="需求信息确认" label-width="200rpx" borderBottom></u-form-item>
        <u-form-item label="基本情况" label-width="200rpx" labelPosition="top" borderBottom>
          <u-radio-group v-model="params.hasDelivered">
            <view class="form-checkbox-group">
              <view class="form-checkbox" v-for="(item, index) in hasDeliveredOptions" :key="index">
                <u-radio activeColor="#4378ff" shape="circle" labelSize="26rpx" :name="item.value" :label="item.label"></u-radio>
              </view>
            </view>
          </u-radio-group>
        </u-form-item>
        <u-form-item label="房屋状态" label-width="200rpx" labelPosition="top" borderBottom>
          <u-radio-group v-model="params.houseStatus">
            <view class="form-checkbox-group">
              <view class="form-checkbox" v-for="(item, index) in homeStatusOptions" :key="index">
                <u-radio activeColor="#4378ff" shape="circle" labelSize="26rpx" :name="item.value" :label="item.label"></u-radio>
              </view>
            </view>
          </u-radio-group>
        </u-form-item>
        <u-form-item label="楼盘类型" label-width="200rpx" labelPosition="top" borderBottom>
          <u-radio-group v-model="params.gardenType">
            <view class="form-checkbox-group">
              <view class="form-checkbox" v-for="(item, index) in gardenTypeOptions" :key="index">
                <u-radio activeColor="#4378ff" shape="circle" labelSize="26rpx" :name="item.value" :label="item.label"></u-radio>
              </view>
            </view>
          </u-radio-group>
        </u-form-item>
        <u-form-item label="户型" label-width="200rpx" labelPosition="top" borderBottom>
          <view class="op-flex op-flex-xy-center">
            <u-input
              v-model="params.houseSpaceS"
              border="bottom"
              placeholder="请输入内容"
              type="input"
              inputAlign="center"
              fontSize="26rpx"
            ></u-input>
            <text>室</text>
            <u-input
              v-model="params.houseSpaceT"
              border="bottom"
              placeholder="请输入内容"
              type="input"
              inputAlign="center"
              fontSize="26rpx"
            ></u-input>
            <text>厅</text>
            <u-input
              v-model="params.houseSpaceW"
              border="bottom"
              placeholder="请输入内容"
              type="input"
              inputAlign="center"
              fontSize="26rpx"
            ></u-input>
            <text>卫</text>
          </view>
        </u-form-item>
        <u-form-item label="家庭成员" label-width="200rpx" labelPosition="top" borderBottom>
          <u-radio-group v-model="params.houseFamily">
            <view class="form-checkbox-group">
              <view class="form-checkbox" v-for="(item, index) in jiaTingChengYuanOptions" :key="index">
                <u-radio activeColor="#4378ff" shape="circle" labelSize="26rpx" :name="item.value" :label="item.label"></u-radio>
              </view>
            </view>
          </u-radio-group>
        </u-form-item>
        <u-form-item label="产品风格" label-width="200rpx" labelPosition="top" borderBottom>
          <u-checkbox-group v-model="params.houseDecorationStyle">
            <view class="form-checkbox-group">
              <view class="form-checkbox" v-for="(item, index) in chanPinFengGeOptions" :key="index">
                <u-checkbox activeColor="#4378ff" shape="circle" labelSize="26rpx" :name="item.value" :label="item.label"></u-checkbox>
              </view>
            </view>
          </u-checkbox-group>
        </u-form-item>
        <u-form-item label="施工进度" label-width="200rpx" labelPosition="top" borderBottom>
          <u-radio-group v-model="params.houseDecorationProgress">
            <view class="form-checkbox-group">
              <view class="form-checkbox" v-for="(item, index) in decorationProgressOptions" :key="index">
                <u-radio activeColor="#4378ff" shape="circle" labelSize="26rpx" :name="item.value" :label="item.label"></u-radio>
              </view>
            </view>
          </u-radio-group>
        </u-form-item>
        <u-form-item label="全屋系列" label-width="200rpx" labelPosition="top" borderBottom>
          <u-radio-group v-model="params.houseWholeStyle">
            <view class="form-checkbox-group">
              <view class="form-checkbox" v-for="(item, index) in quanWuXiLiOptions" :key="index">
                <u-radio activeColor="#4378ff" shape="circle" labelSize="26rpx" :name="item.value" :label="item.label"></u-radio>
              </view>
            </view>
          </u-radio-group>
        </u-form-item>
      </u-form>
    </view>
    <view class="pages-toto-task__foot op-flex-xy-center op-flex-between op-p-lg" v-if="!loading">
      <u-button type="primary" text="提交" size="small" @click="saveServiceHouse"></u-button>
    </view>
  </u-popup>
</template>

<script>
import { mapActions } from 'vuex'
export default {
  name: 'HouseInfomationPopup',
  components: {},
  data() {
    return {
      inputStyle: {
        borderBottom: '1px solid #ededed',
        height: '35px',
        margin: '0 .8em'
      },
      showPopup: false,
      serviceId: '',
      brand: '',
      category: '',
      no: '',
      params: {
        hasDelivered: '', // 是否交房
        houseStatus: '', // 房屋状态
        gardenType: '', // 楼盘类型
        houseSpaceS: '', // 室
        houseSpaceT: '', // 厅
        houseSpaceW: '', // 卫
        houseFamily: '', // 家庭成员
        houseDecorationStyle: [], // 产品风格
        houseDecorationProgress: '', // 施工进度
        houseWholeStyle: '' // 全屋系列
      },
      // 字典相关 Start
      hasDeliveredOptions: [], // 基本情况选项
      homeStatusOptions: [], // 房屋状态选项
      gardenTypeOptions: [], // 楼盘类型选项
      jiaTingChengYuanOptions: [], // 家庭成员选项
      chanPinFengGeOptions: [], // 产品风格选项
      decorationProgressOptions: [], // 施工进度选项
      quanWuXiLiOptions: [], // 全屋系列选项
      categoryOptions: [] // 全屋系列选项
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    show({ serviceId, brand, category, no }) {
      this.serviceId = serviceId
      this.brand = brand
      this.category = category
      this.no = no
      this.getMtdsDics()
      this.getselectServiceHouse()
      this.showPopup = true
    },
    checkboxGroupChange(list, key) {
      this.params[key] = list.join(',')
      console.log(this.params[key])
    },
    async getMtdsDics() {
      const dictTypeList = [
        'ROOT_MTDS_house_delivered',
        'ROOT_MTDS_home_status',
        'ROOT_MTDS_house_garden_type',
        'ROOT_MTDS_family',
        'ROOT_MTDS_house_decoration_style',
        'ROOT_MTDS_house_decoration_progress',
        'ROOT_MTDS_house_whole_style'
      ]
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      this.hasDeliveredOptions = resData['ROOT_MTDS_house_delivered']
      this.homeStatusOptions = resData['ROOT_MTDS_home_status']
      this.gardenTypeOptions = resData['ROOT_MTDS_house_garden_type']
      this.jiaTingChengYuanOptions = resData['ROOT_MTDS_family']
      this.chanPinFengGeOptions = resData['ROOT_MTDS_house_decoration_style']
      this.decorationProgressOptions = resData['ROOT_MTDS_house_decoration_progress']
      this.quanWuXiLiOptions = resData['ROOT_MTDS_house_whole_style']
    },
    // 查询房屋需求信息
    async getselectServiceHouse() {
      const { status, data, message } = await this.$http('todoTask/selectServiceHouse', {
        serviceId: this.serviceId
      })
      if (!status) {
        this.$Toast(message || '房屋需求信息加载失败')
        return
      }
      for (const key in this.params) {
        data[key] && (this.params[key] = data[key])
        if (key === 'houseDecorationStyle') {
          this.params[key] = data[key] ? data[key].split(',') : []
        }
      }
    },
    customBack() {
      this.showPopup = false
      uni.$emit('CONTRACT_LIST_REFRESH')
      this.$back()
    },
    async saveServiceHouse() {
      const params = JSON.parse(JSON.stringify(this.params))
      params.houseDecorationStyle = params.houseDecorationStyle.join(',')
      params.serviceId = this.serviceId
      const { status, message } = await this.$http('todoTask/saveServiceHouse', params)
      if (!status) {
        this.$Toast(message || '房屋需求信息提交失败')
        return
      }
      this.$Toast('提交成功')
      setTimeout(() => {
        this.customBack()
      }, 1500)
    }
  }
}
</script>

<style lang="scss" scoped>
.house-infomation {
  padding: 0 24rpx;
  height: calc(100vh - 150rpx);
  overflow: auto;
}
.form-checkbox-group {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 12rpx 0;
  .form-checkbox {
    margin: 12rpx 24rpx 0 0;
  }
}
.pages-toto-task {
  &__cantract {
    padding-bottom: 150rpx;
    /deep/ .u-modal__content {
      padding: 0;
      padding-top: 0;
    }
    /deep/ .u-checkbox {
      padding: 6rpx 0;
    }
  }
  &__foot {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 26;
    box-shadow: 0px 0px 15rpx 0rpx rgba(0, 0, 0, 0.1);
  }
}
</style>
