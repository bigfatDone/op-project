<template>
  <div class="main" v-if="formData">
    <div class="product">
      <img mode="widthFix" :src="handlePath(formData.simpleProductSkuVo.firstImg)" />
      <div class="right">
        <div class="name">{{ formData.simpleProductSkuVo.name }}</div>
        <div class="brand">{{ formData.simpleProductSkuVo.brandName || '' }}{{ formData.simpleProductSkuVo.categoryName || '' }}</div>
      </div>
    </div>
    <div class="from">
      <MyField
        required
        v-model="formData.startTime"
        label="领取开始时间"
        label-width="200"
        :disabled="true"
        input-align="right"
        placeholder="请选择开始时间"
        right-icon="arrow-down"
        @click="showPicker('startTime')"
      ></MyField>
      <MyField
        required
        v-model="formData.endTime"
        label="领取结束时间"
        label-width="200"
        :disabled="true"
        input-align="right"
        placeholder="请选择结束时间"
        right-icon="arrow-down"
        @click="showPicker('endTime')"
      ></MyField>
      <MyField
        v-model="formData.stock"
        label="总剩余库存"
        label-width="220"
        input-align="right"
        placeholder="请输入总剩余库存"
        :disabled="true"
      ></MyField>
      <MyField
        v-model="formData.plusStock"
        label="更新库存"
        label-width="200"
        input-align="right"
        placeholder="请输入更新库存"
        @input="inputData($event, 'plusStock', 'int')"
      ></MyField>
      <MyField
        required
        v-model="formData.price"
        label="售价"
        label-width="200"
        input-align="right"
        placeholder="请输入售价"
        @input="inputData($event, 'price', 'price')"
      ></MyField>
      <MyField
        v-model="formData.fakeSales"
        label="虚拟已售"
        label-width="200"
        input-align="right"
        placeholder=" "
        @input="inputData($event, 'fakeSales', 'int')"
      ></MyField>
      <div class="field-title-2" @click="showMoreData = !showMoreData">
        <span>更多设置</span>
        <u-icon :name="showMoreData ? 'arrow-up' : 'arrow-down'" color="#BBBBBB" size="34"></u-icon>
      </div>
      <div v-show="showMoreData">
        <MyField
          required
          v-model="formData.groupTypeName"
          label="拼团模式"
          label-width="200"
          input-align="right"
          placeholder="请选择拼团模式"
          right-icon="arrow-down"
          :disabled="!!activityInfo.status"
          @click="clickGroupType"
        ></MyField>
        <MyField v-if="!formData.delivery" required label="是否开启定金" label-width="200" input-align="right" :disabled="true">
          <template slot="right">
            <radio-group @change="openDepositChange">
              <radio :value="0" :checked="0 == formData.openDeposit" color="#F58E18" style="transform: scale(0.9)">不开启</radio>
              <radio :value="1" :checked="1 == formData.openDeposit" color="#F58E18" style="transform: scale(0.9)">开启</radio>
            </radio-group>
          </template>
        </MyField>
        <MyField
          v-if="!formData.delivery && formData.openDeposit === 1"
          required
          v-model="formData.deposit"
          label="定金"
          label-width="200"
          input-align="right"
          placeholder="请输入定金"
          @input="inputData($event, 'deposit', 'price')"
        ></MyField>

        <MyField
          required
          v-model="formData.validStartDate"
          label="核销有效开始时间"
          label-width="200"
          :disabled="true"
          input-align="right"
          placeholder="请选择开始时间"
          right-icon="arrow-down"
          @click="showPicker('validStartDate')"
        ></MyField>
        <MyField
          required
          v-model="formData.validEndDate"
          label="核销有效结束时间"
          label-width="200"
          :disabled="true"
          input-align="right"
          placeholder="请选择结束时间"
          right-icon="arrow-down"
          @click="showPicker('validEndDate')"
        ></MyField>
        <MyField
          required
          v-model="formData.groupNumber"
          label="成团人数"
          label-width="200"
          input-align="right"
          placeholder=""
          :disabled="!!activityInfo.status && formData.id"
          @input="inputData($event, 'groupNumber', 'plusInt')"
        ></MyField>
      </div>

      <u-datetime-picker
        ref="datetimePicker"
        mode="datetime"
        :value="formData[currentTimeField]"
        :show="showTimePicker"
        @confirm="chooseTime"
        :closeOnClickOverlay="true"
        @close="showTimePicker = false"
        @cancel="showTimePicker = false"
        :formatter="datetimePickerFormatter"
      ></u-datetime-picker>

      <u-picker
        :show="showGroupTypePicker"
        :defaultIndex="[defaultGroupTypeIndex]"
        :columns="[groupTypeList]"
        keyName="label"
        @confirm="chooseGroupType"
        :closeOnClickOverlay="true"
        @close="showGroupTypePicker = false"
        @cancel="showGroupTypePicker = false"
      ></u-picker>
    </div>
    <div class="footer">
      <CustomButton width="654rpx" height="88rpx" background="#F19048" radius="8rpx" font-size="34rpx" @onClick="save">保存</CustomButton>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { isMoney, formatInput } from '@/pages-activity/static/validate'
import { handlePath } from '@/utils/tools'
import { getDate, datetimePickerFormatter } from '@/pages-activity/static/tools'
import CustomButton from '@/pages-activity/components/CustomButton.vue'
import MyField from '@/pages-activity/components/MyField.vue'
export default {
  components: {
    MyField,
    CustomButton
  },
  data() {
    return {
      id: '',
      formData: null,
      currentTimeField: '',
      showTimePicker: false,
      showMoreData: false,
      groupTypeList: [
        { label: '多人成团', value: 0 },
        { label: '阶梯式拼团', value: 1 },
        { label: '千人团', value: 2 }
      ],
      defaultGroupTypeIndex: 0,
      showGroupTypePicker: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
  },
  async onLoad(query) {
    this.id = query.id
    this.getDetail()
  },
  methods: {
    handlePath,
    datetimePickerFormatter,
    inputData(value, key, type) {
      value = formatInput(value, type)
      this.$nextTick(() => {
        this.$set(this.formData, key, value)
      })
    },
    async getDetail() {
      const res = uni.getStorageSync('editGroupDetail')
      this.formData = res.groupPurchaseProduct
      this.groupPurchaseTaskList = res.groupPurchaseTaskList
      this.groupTypeList.forEach((item, index) => {
        if (item.value === this.formData.groupType) {
          this.$set(this.formData, 'groupTypeName', item.label)
          this.defaultGroupTypeIndex = index
        }
      })
    },
    async save() {
      if (!isMoney(this.formData.price)) {
        return this.$Toast('请输入正确的售价')
      }
      if (parseFloat(this.formData.price) < 0.01) {
        return this.$Toast('售价必须大于等于0.01')
      }

      if (this.formData.openDeposit === 1) {
        if (!isMoney(this.formData.deposit)) {
          return this.$Toast('请输入正确的定金')
        }
        if (parseFloat(this.formData.deposit) < 0.01) {
          return this.$Toast('定金必须大于等于0.01')
        }
      }
      if (getDate(this.formData.startTime).getTime() >= getDate(this.formData.endTime).getTime()) {
        return this.$Toast('领取结束时间必须大于开始时间')
      }
      if (getDate(this.formData.validStartDate).getTime() >= getDate(this.formData.validEndDate).getTime()) {
        return this.$Toast('核销结束时间必须大于开始时间')
      }
      if (this.formData.openDeposit === 1) {
        if (!isMoney(this.formData.deposit)) {
          return this.$Toast('请输入正确的定金')
        }
        if (parseFloat(this.formData.deposit) < 0.01) {
          return this.$Toast('定金必须大于等于0.01')
        }
      }
      if (getDate(this.formData.endTime).getTime() >= getDate(this.formData.validEndDate).getTime()) {
        return this.$Toast('核销结束时间必须大于领取结束时间')
      }

      if (!this.formData.groupNumber) {
        return this.$Toast('请输入成团人数')
      }

      const params = {
        groupPurchaseProduct: this.formData,
        groupPurchaseTaskList: this.groupPurchaseTaskList.length ? this.groupPurchaseTaskList : null
      }
      params.groupPurchaseProduct.plusStock = params.groupPurchaseProduct.plusStock || 0
      params.groupPurchaseProduct.fakeSales = params.groupPurchaseProduct.fakeSales || 0
      const { status, message } = await this.$http('activity/product/saveGroupPurchase', params)
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast('保存成功')
      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    },
    showPicker(field) {
      this.currentTimeField = field
      this.$nextTick(function () {
        this.$refs.datetimePicker.init()
        this.showTimePicker = true
      })
    },
    chooseTime(e) {
      const seconds = this.currentTimeField.includes('EndDate') ? '59' : '00'
      this.formData[this.currentTimeField] = uni.$u.timeFormat(new Date(e.value), 'yyyy-mm-dd hh:MM:' + seconds)
      this.showTimePicker = false
    },
    openDepositChange(value) {
      this.formData.openDeposit = parseInt(value.detail.value)
    },
    clickGroupType() {
      if (this.activityInfo.status) {
        return
      }
      this.showGroupTypePicker = true
    },
    chooseGroupType({ value }) {
      this.formData.groupType = value[0].value
      this.formData.groupTypeName = value[0].label
      this.showGroupTypePicker = false
    }
  },
  onUnload() {
    uni.removeStorageSync('editGroupDetail')
  }
}
</script>

<style scoped lang="scss">
@import '../../../static/productSettingDetail.scss';
.field-title-2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  > span {
    color: #999999;
    font-size: 30rpx;
  }
}
</style>
