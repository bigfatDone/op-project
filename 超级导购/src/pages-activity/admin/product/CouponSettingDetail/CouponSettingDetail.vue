<template>
  <div class="main">
    <div class="product" v-if="detail">
      <img mode="widthFix" :src="handlePath(detail.image)" />
      <div class="right">
        <div class="name">{{ detail.name }}</div>
        <div class="brand">{{ detail.brandName || '' }}{{ detail.categoryName || '' }}</div>
      </div>
    </div>
    <div class="from" v-if="formData">
      <MyField
        required
        v-model="formData.receiveStartDate"
        label="领取开始时间"
        label-width="200"
        :disabled="true"
        input-align="right"
        placeholder="请选择开始时间"
        right-icon="arrow-down"
        @click="showPicker('receiveStartDate')"
      ></MyField>
      <MyField
        required
        v-model="formData.receiveEndDate"
        label="领取结束时间"
        label-width="200"
        :disabled="true"
        input-align="right"
        placeholder="请选择结束时间"
        right-icon="arrow-down"
        @click="showPicker('receiveEndDate')"
      ></MyField>
      <MyField
        v-model="formData.couponStock"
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
          v-model="formData.couponTypeName"
          label="券模式"
          label-width="200"
          input-align="right"
          :disabled="true"
          right-icon="arrow-down"
        ></MyField>
        <MyField
          required
          v-model="formData.brandName"
          label="所属品牌"
          label-width="200"
          :disabled="true"
          input-align="right"
          placeholder="请选择所属品牌"
          right-icon="arrow-down"
          @click="showBrandPicker = true"
        ></MyField>
        <MyField
          required
          v-model="formData.categoryName"
          label="所属品类"
          label-width="200"
          :disabled="true"
          input-align="right"
          placeholder="请选择所属品类"
          right-icon="arrow-down"
          @click="showCategoryPicker = true"
        ></MyField>
        <MyField
          required
          v-model="formData.name"
          label="优惠券名称"
          label-width="200"
          input-align="right"
          placeholder="请输入优惠券名称"
          @input="inputData($event, 'name')"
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
        <div class="field-title">
          <div>
            <span class="star">*</span>
            优惠券主图
          </div>
        </div>
        <div class="upload-block">
          <sl-upload-one v-model="formData.image"></sl-upload-one>
          <div class="upload-tips">建议宽800*高800，支持jpg、png，5M以内</div>
        </div>

        <div class="field-title">使用规则</div>
        <div class="textarea">
          <u-input
            placeholder="请输入内容"
            v-model="formData.content"
            maxlength="1000"
            :clearable="false"
            type="textarea"
            :custom-style="{
              background: '#F9F9F9',
              borderRadius: '18rpx',
              color: '#666666',
              fontSize: '26rpx',
              padding: '24rpx'
            }"
          />
        </div>

        <div class="field-title">优惠券详情图片</div>
        <div class="upload-block">
          <sl-upload v-model="formData.detailImageList" :maxCount="5"></sl-upload>
          <div class="upload-tips">仅限上传5MB以内的图片（最多5张）</div>
        </div>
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
        v-if="brandList"
        :show="showBrandPicker"
        :defaultIndex="[defaultBrandIndex]"
        :columns="[brandList]"
        keyName="brandName"
        @confirm="chooseBrand"
        :closeOnClickOverlay="true"
        @close="showBrandPicker = false"
        @cancel="showBrandPicker = false"
      ></u-picker>
      <u-picker
        v-if="categoryList"
        :show="showCategoryPicker"
        :defaultIndex="[defaultCategoryIndex]"
        :columns="[categoryList]"
        keyName="categoryName"
        @confirm="chooseCategory"
        :closeOnClickOverlay="true"
        @close="showCategoryPicker = false"
        @cancel="showCategoryPicker = false"
      ></u-picker>
    </div>
    <div class="footer">
      <CustomButton width="654rpx" height="88rpx" background="#F19048" radius="8rpx" font-size="34rpx" @onClick="save">保存</CustomButton>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
import { getDate, datetimePickerFormatter } from '@/pages-activity/static/tools'
import { formatInput } from '@/pages-activity/static/validate'
import env from '@/utils/env'
import CustomButton from '@/pages-activity/components/CustomButton.vue'
import MyField from '@/pages-activity/components/MyField.vue'
export default {
  components: {
    CustomButton,
    MyField
  },
  data() {
    return {
      id: '',
      detail: null,
      formData: null,
      currentTimeField: '',
      showTimePicker: false,
      showMoreData: false,
      // 券模式
      modelArr: [
        { value: 0, label: '单品类券' },
        { value: 1, label: '全品类券' }
      ],
      showModePicker: false,
      defaultModeIndex: 0,
      brandList: null,
      categoryList: null,
      showBrandPicker: false,
      showCategoryPicker: false,
      defaultBrandIndex: 0,
      defaultCategoryIndex: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
  },
  async onLoad(query) {
    this.id = query.id
    await this.getBrandCategory()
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
    // 获取品牌品类
    async getBrandCategory() {
      const { status, data, message } = await this.$http('activity/product/findBrandCategoryByActivityId', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.brandList = data
    },
    async getDetail() {
      const res = uni.getStorageSync('editCouponDetail')
      this.detail = JSON.parse(JSON.stringify(res))
      this.formData = res
      if (this.formData.brandId === '1000000000000000001') {
        this.formData.couponType = 1
        this.formData.couponTypeName = '全品类券'
        this.defaultModeIndex = 1
      } else {
        this.formData.couponType = 0
        this.formData.couponTypeName = '单品类券'
        this.defaultModeIndex = 0
      }
      if (this.brandList.length) {
        this.categoryList = []
        this.brandList.find((item, index) => {
          if (item.id === this.formData.brandId) {
            this.defaultBrandIndex = index
            this.categoryList = item.categoryList
            item.categoryList.find((category, cIndex) => {
              if (category.id === this.formData.categoryId) {
                this.defaultCategoryIndex = cIndex
                return true
              }
            })
            return true
          }
        })
      }
      const detailImages = JSON.parse(this.formData.detailImages)
      this.$set(
        this.formData,
        'detailImageList',
        detailImages.map((img) => ({ url: env.ossUrl + '/' + img, path: img, ossKey: img }))
      )
    },
    async save() {
      if (getDate(this.formData.receiveStartDate).getTime() >= getDate(this.formData.receiveEndDate).getTime()) {
        return this.$Toast('领取结束时间必须大于开始时间')
      }
      if (!this.formData.name) {
        return this.$Toast('请输入优惠券名称')
      }
      if (getDate(this.formData.validStartDate).getTime() >= getDate(this.formData.validEndDate).getTime()) {
        return this.$Toast('核销结束时间必须大于开始时间')
      }
      if (getDate(this.formData.receiveEndDate).getTime() >= getDate(this.formData.validEndDate).getTime()) {
        return this.$Toast('核销结束时间必须大于领取结束时间')
      }
      if (!this.formData.image) {
        return this.$Toast('请上传优惠券主图')
      }
      const params = {
        ...this.formData,
        brandId: this.formData.couponType === 1 ? '1000000000000000001' : this.formData.brandId,
        categoryId: this.formData.couponType === 1 ? '1000000000000000002' : this.formData.categoryId
      }
      params.plusStock = params.plusStock || 0
      params.fakeSales = params.fakeSales || 0
      params.detailImages = this.formData.detailImageList.map((img) => {
        return img.path || img.url
      })
      params.detailImages = JSON.stringify(params.detailImages)
      delete params.detailImageList
      const { status, message } = await this.$http('activity/product/addOrUpdateActivityCoupon', params)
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
    chooseBrand({ value }) {
      this.formData.brandId = value[0].id
      this.formData.brandName = value[0].brandName
      this.showBrandPicker = false
    },
    chooseCategory({ value }) {
      this.formData.categoryId = value[0].id
      this.formData.categoryName = value[0].categoryName
      this.showCategoryPicker = false
    }
  },
  onUnload() {
    uni.removeStorageSync('editCouponDetail')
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
