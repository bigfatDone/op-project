<template>
  <sl-collapse title="量尺沟通" toggler>
    <template #content>
      <u-form :model="params" :labelStyle="{ fontSize: '26rpx' }">
        <view style="padding: 0 24rpx">
          <u-form-item label="家用大型设备：" label-width="300rpx" labelPosition="top" borderBottom>
            <u-checkbox-group placement="row" v-model="params.houseDevice" @change="checkboxGroupChange($event, 'houseDevice')">
              <view class="form-checkbox-group">
                <view class="form-checkbox" v-for="(item, index) in dictionary.houseEvice" :key="index">
                  <u-checkbox activeColor="#4378ff" shape="circle" labelSize="26rpx" :name="item.value" :label="item.label"></u-checkbox>
                </view>
              </view>
            </u-checkbox-group>
            <u-input placeholder="请输入其他" border="none" type="input" fontSize="26rpx" v-model="params.houseDeviceOther"></u-input>
          </u-form-item>
          <u-form-item label="房子朝向：" label-width="300rpx" labelPosition="top" borderBottom>
            <u-radio-group v-model="params.spaceDirection">
              <view class="form-checkbox-group">
                <view class="form-checkbox" v-for="(item, index) in dictionary.houseSpaceDirection" :key="index">
                  <u-radio labelSize="26rpx" v-model="item.checked" :name="item.value" :label="item.label"></u-radio>
                </view>
              </view>
            </u-radio-group>
            <u-input
              placeholder="请输入其他房屋朝向"
              border="none"
              type="input"
              fontSize="26rpx"
              v-model="params.spaceDirectionOther"
            ></u-input>
          </u-form-item>
          <u-form-item label="施工进度：" label-width="300rpx" labelPosition="top" borderBottom>
            <u-radio-group v-model="params.houseDecorationProgress">
              <view class="form-checkbox-group">
                <view class="form-checkbox" v-for="(item, index) in dictionary.houseDecorationProgress" :key="index">
                  <u-radio labelSize="26rpx" v-model="item.checked" :name="item.value" :label="item.label"></u-radio>
                </view>
              </view>
            </u-radio-group>
          </u-form-item>
          <u-form-item label="家装公司" label-width="200rpx" borderBottom>
            <u-input
              placeholder="请输入家装公司"
              border="none"
              type="input"
              inputAlign="right"
              fontSize="26rpx"
              :clearable="false"
              v-model="params.decorationCompany"
            ></u-input>
          </u-form-item>
          <u-form-item label="联系方式" label-width="200rpx" borderBottom>
            <u-input
              placeholder="请输入联系方式"
              border="none"
              type="input"
              inputAlign="right"
              fontSize="26rpx"
              :clearable="false"
              v-model="params.decorationCompanyContact"
            ></u-input>
          </u-form-item>
          <u-form-item label="面积及报价" label-width="200rpx" borderBottom>
            <u-input
              placeholder="请输入面积及报价"
              border="none"
              type="input"
              inputAlign="right"
              fontSize="26rpx"
              :clearable="false"
              v-model="params.areaQuotation"
            ></u-input>
          </u-form-item>
          <u-form-item label="客户预约看方案时间" label-width="300rpx" borderBottom>
            <view @click="timeReservationShow = true" class="op-flex op-flex-end">
              <view class="op-p-r-10">
                {{ params.timeReservation ? $u.timeFormat(params.timeReservation, 'yyyy-mm-dd') : '请选择' }}
              </view>
              <view class="op-color-main">选择</view>
            </view>
            <u-datetime-picker
              :show="timeReservationShow"
              v-model="params.timeReservation"
              @cancel="timeReservationShow = false"
              @confirm="timeReservationShow = false"
              mode="date"
            ></u-datetime-picker>
          </u-form-item>
          <u-form-item label="备注" label-width="200rpx" borderBottom>
            <u-input
              placeholder="请输入备注"
              border="none"
              type="input"
              inputAlign="right"
              fontSize="26rpx"
              :clearable="false"
              v-model="params.remark"
            ></u-input>
          </u-form-item>
          <u-form-item label="语音备注" label-width="200rpx" borderBottom>
            <sl-recorder v-model="params.voiceAttachments" :multiple="true" text-color="#4378ff"></sl-recorder>
          </u-form-item>
          <u-form-item label="家装公司照片上传：" labelPosition="top" label-width="300rpx">
            <view class="op-m-t-20">
              <sl-upload v-model="params.attachments"></sl-upload>
            </view>
          </u-form-item>
        </view>
      </u-form>
    </template>
  </sl-collapse>
</template>

<script>
export default {
  components: {},
  props: {
    dictionary: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      params: {
        businessId: '',
        attachments: [], // 量尺沟通 - 家装公司图片上传
        voiceAttachments: [], // 量尺沟通 - 语音备注
        remark: '', // 量尺沟通 - 备注
        areaQuotation: '', // 量尺沟通 - 面积及报价
        timeReservation: Number(new Date()), // 量尺沟通 - 客户预约看方案时间
        houseDevice: [], // 家用大设备
        houseDeviceOther: '', // 其他家用大设备
        spaceDirection: '', // 房屋朝向
        spaceDirectionOther: '', // 房屋朝向其他
        houseDecorationProgress: '', // 施工进度
        decorationCompany: '', // 家装公司
        decorationCompanyContact: '' // 家装公司联系方式
      },
      timeReservationShow: false
    }
  },
  computed: {
    startDate: function () {
      return this.$u.timeFormat(new Date(), 'yyyy-mm-dd')
    }
  },
  methods: {
    biClick() {
      this.$emit('biClick', 'measure_registration')
    },
    initData(params) {
      console.log('params123', params)
      Object.keys(this.params).forEach((key) => {
        this.params[key] = params[key]
      })
    },
    checkboxGroupChange(list, key) {
      this.params[key] = list
    },
    /**
     * @desc 客户预约看方案时间
     */
    timeReservationConfirm(e) {
      console.log(e)
    }
  }
}
</script>

<style lang="scss" scoped>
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
</style>
