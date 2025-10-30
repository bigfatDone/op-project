<template>
  <div class="main">
    <div class="product" v-if="detail">
      <img v-if="detail.posterPhoto" mode="widthFix" :src="handlePath(detail.posterPhoto)" />
      <div class="right">
        <div class="name">{{ detail.name }}</div>
        <div class="brand">{{ detail.brandName || '' }}{{ detail.categoryName || '' }}</div>
      </div>
    </div>
    <div class="from" v-if="formData">
      <MyField
        required
        v-model="formData.buyStartDate"
        label="购买开始时间"
        label-width="200"
        :disabled="true"
        input-align="right"
        placeholder="请选择开始时间"
        right-icon="arrow-down"
        @click="showPicker('buyStartDate')"
      ></MyField>
      <MyField
        required
        v-model="formData.buyEndDate"
        label="购买结束时间"
        label-width="200"
        :disabled="true"
        input-align="right"
        placeholder="请选择结束时间"
        right-icon="arrow-down"
        @click="showPicker('buyEndDate')"
      ></MyField>
      <MyField
        v-model="formData.cardStock"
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
        <MyField v-model="formData.cardTypeName" label="售卡模式" label-width="200" input-align="right" :disabled="true"></MyField>
        <MyField
          required
          v-model="formData.name"
          label="优惠卡名称"
          label-width="200"
          input-align="right"
          placeholder="请输入优惠卡名称"
          @input="inputData($event, 'name')"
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
            优惠卡主图
          </div>
        </div>
        <div class="upload-block">
          <sl-upload-one v-model="formData.posterPhoto"></sl-upload-one>
          <div class="upload-tips">仅限上传1张，建议尺寸1：1，仅支持jpg、png、gif</div>
        </div>

        <div class="field-title">优惠卡详情描述</div>
        <div class="textarea">
          <u-input
            placeholder="请输入内容"
            v-model="formData.detailText"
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

        <div class="field-title">优惠卡详情图片</div>
        <div class="upload-block">
          <sl-upload v-model="formData.detailImageList" :maxCount="9"></sl-upload>
          <div class="upload-tips">仅限上传9张，仅支持jpg、png、gif；建议尺寸长度1080，宽度自适应</div>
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
import { isMoney, formatInput } from '@/pages-activity/static/validate'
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
      brandList: null,
      categoryList: null,
      currentTimeField: '',
      showTimePicker: false,
      showMoreData: false,
      cardMode: {
        0: '售卡A模式（单品类卡）',
        1: '售卡B模式（全品类卡）'
      },
      showBrandPicker: false,
      showCategoryPicker: false,
      defaultBrandIndex: 0,
      defaultCategoryIndex: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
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
      const { status, data, message } = await this.$http('activity/product/fetchCardPriceDetail', {
        activityCardId: this.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.detail = JSON.parse(JSON.stringify(data))
      this.formData = data
      this.formData.cardTypeName = this.cardMode[this.formData.cardType]
      const detailImages = JSON.parse(this.formData.detailImages)
      this.$set(
        this.formData,
        'detailImageList',
        detailImages.map((img) => ({ url: env.ossUrl + '/' + img, path: img, ossKey: img }))
      )

      if (this.brandList.length) {
        this.categoryList = []
        this.brandList.find((item, index) => {
          if (item.id === this.detail.brandId) {
            this.defaultBrandIndex = index
            this.detail.brandName = item.brandName
            this.formData.brandName = item.brandName
            this.categoryList = item.categoryList
            item.categoryList.find((category, cIndex) => {
              if (category.id === this.detail.categoryId) {
                this.defaultCategoryIndex = cIndex
                this.detail.categoryName = category.categoryName
                this.formData.categoryName = category.categoryName
                return true
              }
            })
            return true
          }
        })
      }
    },
    async save() {
      if (!isMoney(this.formData.price)) {
        return this.$Toast('请输入正确的售价')
      }
      if (parseFloat(this.formData.price) < 0.01) {
        return this.$Toast('售价必须大于等于0.01')
      }
      if (!this.formData.name) {
        return this.$Toast('请输入优惠卡名称')
      }
      if (!this.formData.posterPhoto) {
        return this.$Toast('请上传优惠卡主图')
      }
      if (getDate(this.formData.buyStartDate).getTime() >= getDate(this.formData.buyEndDate).getTime()) {
        return this.$Toast('购买结束时间必须大于开始时间')
      }
      if (getDate(this.formData.validStartDate).getTime() >= getDate(this.formData.validEndDate).getTime()) {
        return this.$Toast('核销结束时间必须大于开始时间')
      }
      if (getDate(this.formData.buyEndDate).getTime() >= getDate(this.formData.validEndDate).getTime()) {
        return this.$Toast('核销结束时间必须大于购买结束时间')
      }
      const params = {
        activityId: this.activityInfo.id,
        ...this.formData
      }
      params.plusStock = params.plusStock || 0
      params.fakeSales = params.fakeSales || 0
      params.detailImages = this.formData.detailImageList.map((img) => img.path || img.url)
      params.detailImages = JSON.stringify(params.detailImages)
      delete params.detailImageList
      const { status, message } = await this.$http('activity/product/addOrUpdateActivityCard', params)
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
  async onLoad(query) {
    this.id = query.id
    await this.getBrandCategory()
    this.getDetail()
  }
}
</script>

<style scoped lang="scss">
@import '../../../static/productSettingDetail.scss';
</style>
