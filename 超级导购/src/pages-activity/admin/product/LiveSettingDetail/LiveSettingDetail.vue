<template>
  <div class="main">
    <div class="product" v-if="detail">
      <img mode="widthFix" :src="handlePath(detail.simpleProductSkuVo.firstImg)" />
      <div class="right">
        <div class="name">{{ detail.simpleProductSkuVo.name }}</div>
        <div class="brand" v-if="showBrandCategory">
          {{ detail.simpleProductSkuVo.brandName || '' }}{{ detail.simpleProductSkuVo.categoryName || '' }}
        </div>
      </div>
    </div>
    <div class="from" v-if="formData">
      <div class="op-flex op-flex-y-center op-flex-between u-border-bottom">
        <div class="field-title">商品分类</div>
        <div class="op-flex-1 op-flex-y-center op-flex-end">
          <sl-drop-down-select
            :title="classifictionTitle"
            :list="classifictionOptions"
            v-model="formData.classifictionList"
            class="op-flex op-p-r-10"
            titleSize="28"
            headBgColor="transparent"
            :multiple="true"
            @confirm="chooseClassifiction"
          ></sl-drop-down-select>
        </div>
      </div>

      <MyField
        v-model="formData.stock"
        label="剩余库存总数"
        label-width="220"
        input-align="right"
        placeholder="请输入剩余库存总数"
        @input="inputData($event, 'stock', 'int')"
        :disabled="true"
      ></MyField>
      <MyField
        v-model="formData.plusStock"
        label="库存更新数"
        label-width="200"
        input-align="right"
        placeholder="请输入库存更新数"
        @input="inputData($event, 'plusStock', 'int')"
      ></MyField>
      <MyField
        v-model="formData.deposit"
        label="直播定金"
        label-width="200"
        input-align="right"
        placeholder="请输入直播定金"
        @input="inputData($event, 'deposit', 'number')"
      ></MyField>
      <MyField
        v-model="formData.price"
        label="直播价格"
        label-width="200"
        input-align="right"
        placeholder="请输入直播价格"
        @input="inputData($event, 'price', 'number')"
      ></MyField>
      <MyField
        v-if="formData.type === 'PREORDER'"
        v-model="formData.rewardMoney"
        label="下定奖励金额"
        label-width="200"
        input-align="right"
        placeholder="请输入下定奖励金额"
        @input="inputData($event, 'rewardMoney', 'number')"
      ></MyField>
      <div class="field-title">直播商品活动政策</div>
      <div class="textarea">
        <u-input
          placeholder="请输入内容"
          v-model="formData.policy"
          maxlength="100"
          :clearable="false"
          type="textarea"
          :custom-style="{ background: '#F9F9F9', borderRadius: '18rpx', color: '#666666', fontSize: '26rpx', padding: '24rpx' }"
        />
      </div>
    </div>
    <div class="footer">
      <CustomButton width="654rpx" height="88rpx" background="#F19048" radius="8rpx" font-size="34rpx" @onClick="save">保存</CustomButton>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
import { isMoney, formatInput } from '../../../static/validate'
import CustomButton from '@/pages-activity/components/CustomButton.vue'
import MyField from '@/pages-activity/components/MyField.vue'
export default {
  name: 'LiveSettingDetail',
  components: {
    MyField,
    CustomButton
  },
  data() {
    return {
      id: '',
      detail: '',
      showBrandCategory: false,
      formData: {
        stock: '',
        deposit: '',
        price: '',
        rewardMoney: '',
        plusStock: 0,
        policy: '',
        type: '',
        classifictionList: []
      },
      classifictionOptions: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo']),
    classifictionTitle() {
      const selected = this.classifictionOptions.filter((item) => this.formData.classifictionList.includes(item.value))
      return selected && selected.length ? selected.map((item) => item.fsItemDesc).join('，') : '请选择商品分类'
    }
  },
  methods: {
    handlePath,
    async getLiveConfig() {
      const { status, data, message } = await this.$http('activity/product/getLiveConfig', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.showBrandCategory = data.showBrandCategory
    },
    inputData(value, key, type) {
      value = formatInput(value, type)
      this.$nextTick(() => {
        this.formData[key] = value
      })
    },
    async getDetail() {
      const { status, data, message } = await this.$http('activity/live/getProductDetail', {
        liveProductId: this.id,
        userAccountId: this.activityUser.userActivityAccount.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.detail = data
      this.formData.stock = this.detail.stock
      this.formData.deposit = this.detail.deposit
      this.formData.price = this.detail.price
      this.formData.rewardMoney = this.detail.rewardMoney
      this.formData.policy = this.detail.policy
      this.formData.type = this.detail.type
      this.formData.classifictionList = this.detail.classifictionList
    },
    async save() {
      if (!this.formData.classifictionList.length) {
        return this.$Toast('请选择商品分类')
      }
      if (!this.formData.plusStock && this.formData.plusStock !== 0) {
        return this.$Toast('请输入更新库存')
      }
      if (!/^-?\d+$/.test(this.formData.plusStock)) {
        return this.$Toast('更新库存必须为整数')
      }
      if (parseInt(this.formData.stock) + parseInt(this.formData.plusStock) < 0) {
        return this.$Toast('更新后的总库存不能小于0')
      }
      if (!isMoney(this.formData.deposit)) {
        return this.$Toast('请输入正确的直播定金金额')
      }
      if (!isMoney(this.formData.price)) {
        return this.$Toast('请输入正确的直播价格金额')
      }
      if (this.formData.type === 'PREORDER' && !isMoney(this.formData.rewardMoney)) {
        return this.$Toast('请输入下定奖励金额')
      }
      if (parseFloat(this.formData.deposit) < 0.01) {
        return this.$Toast('直播定金金额必须大于等于0.01')
      }
      if (parseFloat(this.formData.price) < 0.01) {
        return this.$Toast('直播价格金额必须大于等于0.01')
      }
      const { status, message } = await this.$http('activity/product/updateLiveProduct', {
        activityId: this.activityInfo.id,
        productSkuId: this.detail.productSkuId,
        id: this.id,
        plusStock: this.formData.plusStock,
        deposit: this.formData.deposit,
        price: this.formData.price,
        rewardMoney: this.formData.type === 'PREORDER' ? this.formData.rewardMoney : 0,
        policy: this.formData.policy,
        recommend: this.detail.recommend,
        classifictionList: this.formData.classifictionList
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast('保存成功')
      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    },
    // 获取直播商品分类字典
    async getProductDictionaryList() {
      const { status, data, message } = await this.$http('activity/live/getProductDictionaryList', {
        type: 'productClassification'
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      data.forEach((item) => {
        item.label = item.fsItemDesc
        item.value = item.fsItemCode
      })
      this.classifictionOptions = data
    },
    chooseClassifiction(value) {
      this.formData.classifictionList = value
    }
  },
  onLoad(query) {
    this.id = query.id
    this.getDetail()
    this.getLiveConfig()
    this.getProductDictionaryList()
  }
}
</script>

<style scoped lang="scss">
@import '../../../static/productSettingDetail.scss';
</style>
