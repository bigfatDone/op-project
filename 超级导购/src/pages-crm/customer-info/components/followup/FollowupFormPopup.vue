<template>
  <u-popup :show="isVisible" mode="center" :safeAreaInsetBottom="false" @close="closePopup" round="20" closeable>
    <view class="popup-content">
      <view class="popup-header">
        <text class="popup-title">{{ isView ? '查看跟进' : '添加跟进' }}</text>
      </view>
      <view class="popup-body" v-if="!isLoading">
        <!-- 跟进方式 -->
        <followup-method-item v-model="form.followupMethod" :disabled="isView" @change="onFollowupMethodChange" />
        <!-- 进店时间 -->
        <view class="form-item">
          <text class="form-label">{{ currentDateTitle }}</text>
          <u-datetime-picker
            ref="datetimePicker"
            :show="showDatePicker"
            v-model="form.followupDt"
            :maxDate="maxDate"
            mode="date"
            @cancel="showDatePicker = false"
            @confirm="showDatePicker = false"
          ></u-datetime-picker>
          <view class="form-date" @click="onShowDatePicker">
            <view class="form-value" v-if="form.followupDt">{{ form.followupDt | formatDate }}</view>
            <view class="form-value" v-else>请选择日期</view>
            <u-icon size="24" name="calendar"></u-icon>
          </view>
        </view>
        <!-- 展厅参观 1-->
        <template v-if="form.followupMethod === FollowupMethod.VISIT_SHOWROOM">
          <RadioFormItem v-model="form.completed" label="布局沟通" :disabled="isView" />
          <!-- 产品需求 -->
          <CategoryFormItem v-model="form.category" label="产品需求" multiple :disabled="isView" />
          <!-- 预算报价 -->
          <AmountInputFormItem v-model="form.amount" label="预算报价" :disabled="isView" />
        </template>
        <!-- 上门量尺2 -->
        <template v-if="form.followupMethod === FollowupMethod.CHUCHI">
          <RadioFormItem v-model="form.completed" label="销售陪量" :disabled="isView" />
        </template>
        <!-- 样板房参观 3-->
        <template v-if="form.followupMethod === FollowupMethod.VISIT_MODEL_HOUSE">
          <ModelHouseFormItem v-model="form.modelHouseType" :disabled="isView" />
        </template>
        <!-- 加微信 4-->
        <template v-if="form.followupMethod === FollowupMethod.ADD_WECHAT">
          <view class="form-item">
            <text class="form-label">上传截图</text>
            <sl-upload v-model="form.attachments" accept="image" :disabled="isView" :deletable="!isView" />
          </view>
        </template>
        <!-- 方案确认 5-->
        <template v-if="form.followupMethod === FollowupMethod.SOLUTION_CONFORM">
          <RadioFormItem v-model="form.completed" label="方案预演" :disabled="isView" />
          <RadioFormItem v-model="form.abSolution" label="AB方案" :disabled="isView" />
        </template>
        <!-- 收款 7-->
        <template v-if="form.followupMethod === FollowupMethod.RECEIVED_DEPOSIT">
          <CategoryFormItem v-model="form.category" label="收定品类" multiple :disabled="isView" @change="onCategoryChange" />
          <AmountInputFormItem v-model="form.amount" label="收定金额" is-row :disabled="isView" v-if="isView" />
          <template v-else>
            <view v-for="(item, index) in form.categoryList" :key="index">
              {{ item.categoryName }}
              <AmountInputFormItem v-model="item.amount" label="收定金额" is-row :disabled="isView" />
            </view>
          </template>
        </template>
        <!-- 退定 8 -->
        <template v-if="form.followupMethod === FollowupMethod.REFUND_DEPOSIT">
          <CategoryFormItem
            v-model="form.category"
            label="收定品类"
            multiple
            :disabled="isView"
            :active-list="categoryAmounts"
            @change="onCategoryChange"
          />
          <AmountInputFormItem v-model="form.amount" label="退定金额" is-row :disabled="isView" v-if="isView" />
          <template v-else>
            <view v-for="(item, index) in form.categoryList" :key="index">
              {{ item.categoryName }}
              <AmountInputFormItem v-model="item.amount" label="退定金额" is-row :disabled="isView" />
            </view>
          </template>
        </template>
        <!-- 入户家访 10 -->
        <template v-if="form.followupMethod === FollowupMethod.HOME_VISIT">
          <view class="form-item">
            <text class="form-label">上传附件</text>
            <sl-upload v-model="form.attachments" accept="image" :disabled="isView" :deletable="!isView" />
          </view>
        </template>
      </view>
      <view class="popup-footer">
        <button class="confirm-btn" @click="isVisible = false" v-if="isView">关闭</button>
        <button class="confirm-btn" @click="submitForm" v-else>确认添加</button>
      </view>
    </view>
  </u-popup>
</template>

<script>
import { Toast } from '@/utils/dialog'
import {
  categoryName,
  FollowupMethod,
  followUpMethods,
  followUpMethodsAsObject,
  ModelHouseType,
  modelHouseTypeAsObject,
  modelHouseTypeOptions,
  productOptions
} from '@/pages-crm/customer-info/components/followup/constant'
import FollowupMethodItem from '@/pages-crm/customer-info/components/followup/FollowupMethodItem.vue'
import CategoryFormItem from '@/pages-crm/customer-info/components/followup/CategoryFormItem.vue'
import AmountInputFormItem from '@/pages-crm/customer-info/components/followup/AmountInputFormItem.vue'
import RadioFormItem from '@/pages-crm/customer-info/components/followup/RadioFormItem.vue'
import ModelHouseFormItem from '@/pages-crm/customer-info/components/followup/ModelHouseFormItem.vue'

export default {
  name: 'FollowupFormPopup',
  components: { ModelHouseFormItem, RadioFormItem, AmountInputFormItem, CategoryFormItem, FollowupMethodItem },
  filters: {
    formatDate: function (value) {
      if (!value) {
        return ''
      }
      return uni.$u.timeFormat(value, 'yyyy-mm-dd') || ''
    },
    categoryName
  },
  data() {
    return {
      followUpMethodsAsObject,
      FollowupMethod,
      ModelHouseType,
      isLoading: false,
      isVisible: false,
      showDatePicker: false,
      categoryAmounts: [], // 查询有收款的品类
      form: {
        followupMethod: 4, // 跟进方式
        followupDt: Number(new Date()), // 跟进时间
        category: [], // 产品需求\收定品类
        modelHouseType: '', // 样板房类型
        abSolution: null, // AB方案
        completed: null, // 方案预演、销售陪量、布局沟通
        amount: '', // 收定金额、退定金额、预算报价
        attachments: [],
        categoryList: []
      },
      followUpMethods,
      layoutOptions: [
        { label: '是', value: 1 },
        { label: '否', value: 0 }
      ],
      productOptions,
      modelHouseTypeOptions,
      detail: null,
      isView: false,
      maxDate: this.getMaxTimestamp()
    }
  },
  computed: {
    modelHouseTypeAsObject() {
      return modelHouseTypeAsObject
    },
    currentDateTitle() {
      return this.followUpMethods.find((_) => _.value === this.form.followupMethod)?.['dateTitle'] || '跟进时间'
    }
  },
  onReady() {
    // 微信小程序需要用此写法
    this.$refs.datetimePicker.setFormatter(this.formatter)
  },
  methods: {
    getMaxTimestamp() {
      // 获取当前日期
      const now = new Date()
      // 将时间部分设置为 00:00:00
      now.setHours(23, 59, 59, 999)
      return now.getTime()
    },
    onShowDatePicker() {
      this.showDatePicker = !this.isView
    },
    closePopup() {
      this.isVisible = false
      this.form.followupMethod = FollowupMethod.VISIT_SHOWROOM
      this.form.followupDt = Number(new Date())
      this.form.category = []
      this.form.modelHouseType = ''
      this.form.abSolution = ''
      this.form.completed = ''
      this.form.amount = ''
      this.form.attachments = []
      this.isView = false
    },
    async showPopup(serviceId, row) {
      this.isVisible = true
      this.serviceId = serviceId
      // 查询当前服务号是否有退订分类
      const { status, data } = await this.$http('customer/selectCategoryAmount', { serviceId })
      if (status) {
        this.categoryAmounts = data.map((_) => _.category)
      }
      // 是否查阅状态
      this.isView = !!row
      if (this.isView && row.id) {
        this.isLoading = true
        const _row = await this.fetchDetail(row.id)
        this.isLoading = false
        this.form = Object.assign(this.form, _row)
      }
    },
    formatter(type, value) {
      if (type === 'year') {
        return `${value}年`
      }
      if (type === 'month') {
        return `${value}月`
      }
      if (type === 'day') {
        return `${value}日`
      }
      return value
    },
    async fetchDetail(id) {
      uni.showLoading()
      const { status, data } = await this.$http('customer/updatesFollowupSelectInfo', { id }).finally(() => uni.hideLoading())
      if (status) {
        return data
      }
      return false
    },
    validateForm() {
      const errors = {}
      const form = this.form

      // 公共必填字段校验
      if (!form.followupMethod) {
        errors.followupMethod = '请选择跟进方式'
      }
      if (!form.followupDt) {
        errors.followupDt = '请选择日期'
      }

      // 根据跟进方式校验特定字段
      switch (form.followupMethod) {
        case FollowupMethod.VISIT_SHOWROOM: // 1.展厅参观
          if (form.completed === null || form.completed === '') {
            errors.completed = '请选择布局沟通'
          }
          if (!form.category?.length) {
            errors.category = '请选择产品需求'
          }
          if (!form.amount) {
            errors.amount = '请输入预算报价'
          }
          break

        case FollowupMethod.CHUCHI: // 2.上门量尺
          if (form.completed === null || form.completed === '') {
            errors.completed = '请选择销售陪量'
          }
          break

        case FollowupMethod.VISIT_MODEL_HOUSE: // 3.样板房参观
          if (!form.modelHouseType) {
            errors.modelHouseType = '请选择样板房类型'
          }
          break

        case FollowupMethod.ADD_WECHAT: // 4.加微信
          if (!form.attachments?.length) {
            errors.attachments = '请上传截图'
          }
          break

        case FollowupMethod.SOLUTION_CONFORM: // 5.方案确认
          if (form.completed === null || form.completed === '') {
            errors.completed = '请选择方案预演'
          }
          if (form.abSolution === null || form.abSolution === '') {
            errors.abSolution = '请选择AB方案'
          }
          break

        case FollowupMethod.RECEIVED_DEPOSIT: // 7.收款
          if (!form.categoryList?.length) {
            errors.category = '请选择收定品类'
          }
          if (form.categoryList.some((item) => !item.amount)) {
            errors.amount = '请输入收定金额'
          }
          break

        case FollowupMethod.REFUND_DEPOSIT: // 8.退定
          if (!form.categoryList?.length) {
            errors.category = '请选择收定品类'
          }
          if (form.categoryList.some((item) => !item.amount)) {
            errors.amount = '请输入退定金额'
          }
          break

        case FollowupMethod.HOME_VISIT: // 10.入户家访
          if (!form.attachments?.length) {
            errors.attachments = '请上传附件'
          }
          break
        default:
          break
      }

      // 金额格式校验（当有金额字段时）
      if (form.amount && !/^\d+(\.\d{1,2})?$|^\.\d{1,2}$/.test(form.amount)) {
        errors.amount = '金额格式不正确（最多两位小数）'
      }

      return errors
    },
    async submitForm() {
      if (this.isView) {
        return
      }
      const errors = this.validateForm()
      if (Object.keys(errors).length) {
        return Toast(Object.values(errors)[0]) // 提示第一个错误
      }
      uni.showLoading()
      const options = { ...this.form, serviceId: this.serviceId }
      if (Array.isArray(options.category)) {
        options.category = options.category.join(',')
      } else if (!options.category) {
        options.category = '' // 其他默认传空字符串
      }
      const { status, message } = await this.$http('customer/updatesFollowupSave', options).finally(() => uni.hideLoading())
      if (!status) {
        return Toast(message || '添加失败,请稍后再试~')
      }
      // 关闭弹窗和初始化表单
      this.closePopup()
      uni.$emit('REFRESH_FOLLOWUP_DATA', true)
    },
    onCategoryChange(categories) {
      // 删除已存在的 categoryList 不在选择的 categoryList 中的项
      this.form.categoryList = this.form.categoryList.filter((item) => categories.includes(item.category))
      // 新增选择的 categoryList 中不存在的项
      categories.map((category) => {
        if (!this.form.categoryList.some((item) => item.category === category)) {
          const temp = {
            category: category,
            amount: '',
            categoryName: categoryName(category)
          }
          this.form.categoryList.push(temp)
        }
      })
    },
    onFollowupMethodChange(e) {
      this.form.category = []
      this.form.categoryList = []
    }
  }
}
</script>

<style lang="scss" scoped>
:deep(.u-radio) {
  width: 32%;
  margin-bottom: 10rpx;
}
.form-item {
  margin-bottom: 14rpx;
  border-bottom: solid 1px #f0f0f0;
  padding-bottom: 24rpx;
}
.popup-content {
  width: 650rpx;
  background-color: #ffffff;
  padding: 20rpx;
  min-height: 1020rpx;
  display: flex;
  flex-direction: column;
  border-radius: 40rpx;

  .form-label {
    font-size: 28rpx;
    color: #333333;
    margin-bottom: 12rpx;
    display: block;
    font-weight: 500;
    height: 48rpx;
    line-height: 48rpx;
  }
  .form-value {
    font-size: 28rpx;
    color: #333333;
  }
  .u-radio-row {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 12rpx;
    &__plus {
      gap: 28rpx !important;
    }
    &__max {
      gap: 48rpx !important;
    }
  }
  .form-date {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20% 0 0;
    color: #666666;
  }
}

.popup-header {
  padding-bottom: 10rpx;
  border-bottom: 1px solid #f0f0f0;
  text-align: center;
  border-radius: 20rpx;
}
.popup-body {
  padding: 20rpx 0;
}
.radio-item,
.checkbox-item {
  margin: 8rpx 0;
  display: flex;
  align-items: center;
}
.input-box {
  width: 100%;
  height: 40rpx;
  border: 1px solid #ccc;
  border-radius: 8rpx;
  padding: 0 10rpx;
}
.date-picker {
  width: 100%;
  height: 40rpx;
  border: 1px solid #ccc;
  border-radius: 8rpx;
  text-align: center;
  line-height: 40rpx;
}
.picker-text {
  color: #666666;
}
.popup-footer {
  text-align: center;
  margin-top: auto;
  margin-bottom: 14rpx;
}
.confirm-btn {
  border-radius: 8rpx;
  background-color: #007aff;
  color: white;
  padding: 10rpx 40rpx;
  font-size: 28rpx;
}
</style>
