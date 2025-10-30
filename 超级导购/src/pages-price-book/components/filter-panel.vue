<template>
  <u-popup :show="show" mode="bottom" @close="show = false" round="20rpx">
    <view class="order-filter">
      <div class="headline op-flex op-p-x-lg">
        <text class="op-flex-1 canel" @click="show = false">取消</text>
        <text class="title">筛选</text>
        <text class="op-flex-1">&nbsp;</text>
      </div>
      <div class="content op-p-y-lg">
        <!-- <div class="group">
          <div class="group-title">品牌</div>
          <div class="group-body op-clear">
            <div class="group-body_content">
              <span
                op-collect-id="handbill_brand"
                @tap="onCheckBoxAll('brandInclude')"
                class="group-tag"
                :class="{ active: JSON.stringify(params.brandInclude) === '[]' }"
              >
                全部
              </span>
              <span
                op-collect-id="handbill_brand"
                @tap="onCheckBox('brandInclude', item)"
                class="group-tag"
                :class="{ active: params.brandInclude.includes(item.value) }"
                v-for="(item, index) in dicts.ROOT_brand"
                :key="index"
              >
                {{ item.label }}
              </span>
            </div>
          </div>
        </div>
        <div class="group">
          <div class="group-title">品类</div>
          <div class="group-body op-clear">
            <span
              op-collect-id="handbill_brand"
              @tap="onCheckBoxAll('categoryInclude')"
              class="group-tag"
              :class="{ active: JSON.stringify(params.categoryInclude) === '[]' }"
            >
              全部
            </span>
            <span
              op-collect-id="handbill_category"
              @tap="onCheckBox('categoryInclude', item)"
              class="group-tag"
              :class="{ active: params.categoryInclude.includes(item.value) }"
              v-for="(item, index) in dicts.ROOT_category"
              :key="index"
            >
              {{ item.label }}
            </span>
          </div>
        </div> -->

        <div class="group">
          <div class="group-title">长度|高度</div>
          <div class="group-body op-clear">
            <u-input
              placeholder="请输入长度|高度"
              border="surround"
              clearable
              v-model="params.length"
              :fontSize="12"
              customStyle="padding-top: 1px;padding-bottom: 0px;"
            ></u-input>
          </div>
        </div>
        <div class="group">
          <div class="group-title">宽度</div>
          <div class="group-body op-clear">
            <u-input
              placeholder="请输入宽度"
              border="surround"
              clearable
              v-model="params.width"
              :fontSize="12"
              customStyle="padding-top: 1px;padding-bottom: 0px;"
            ></u-input>
          </div>
        </div>
        <div class="group">
          <div class="group-title">深度|厚度</div>
          <div class="group-body op-clear">
            <u-input
              placeholder="请输入深度|厚度"
              border="surround"
              clearable
              v-model="params.height"
              :fontSize="12"
              customStyle="padding-top: 1px;padding-bottom: 0px;"
            ></u-input>
          </div>
        </div>
      </div>
      <div class="footline op-flex">
        <view class="op-flex-1 op-p-base">
          <u-button type="primary" :plain="true" size="small" @click="reset">清空</u-button>
        </view>
        <view class="op-flex-1 op-p-base">
          <u-button type="primary" size="small" @click="submit">确定</u-button>
        </view>
      </div>
    </view>
  </u-popup>
</template>
<script>
import { mapActions } from 'vuex'
const now = new Date()
export default {
  props: {
    value: {
      type: Object,
      default: () => ({
        pageNo: 1,
        pageSize: 10,
        channel: '', //产品渠道
        length: '', //长度|高度
        itemNum: '', //索引码
        catalogId: '', //目录ID
        name: '', //名称
        width: '', //宽度
        category: '', //品类
        brand: '', //品牌
        materialSalesCode: '', //材料|五金销售码
        technologyCode: '', //工艺编码
        height: '' //深度|厚度
      })
    }
  },
  data() {
    return {
      show: false,
      isload: false,
      params: {
        length: '', //长度|高度
        width: '', //宽度
        height: '' //深度|厚度
      },

      dicts: {
        ROOT_brand: [],
        ROOT_category: []
      }
    }
  },
  computed: {},
  watch: {
    value(v) {
      if (JSON.stringify(v) !== JSON.stringify(this.params)) {
        this.params = { ...v }
      }
    }
  },
  created() {
    this.params = { ...this.value }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async open() {
      this.show = true
      if (!this.isLoad) {
        const data = await this.selectDictMapByCon({
          dictTypeList: ['ROOT_brand', 'ROOT_category'],
          restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
        })
        const { ROOT_brand, ROOT_category } = data
        this.$set(this.dicts, 'ROOT_brand', ROOT_brand)
        this.$set(this.dicts, 'ROOT_category', ROOT_category)
        this.isLoad = true
      }
    },
    reset() {
      this.params.length = ''
      this.params.width = ''
      this.params.height = ''
      this.$emit('input', this.params)
    },
    submit() {
      this.show = false
      this.$emit('input', this.params)
      this.$emit('confirm')
    },
    onCheckBoxAll(type) {
      this.params[type] = []
      this.$forceUpdate()
    },
    onCheckBox(type, item) {
      if (item.value === '') {
        this.params[type] = []
      }
      if (this.params[type].includes(item.value)) {
        const i = this.params[type].findIndex((x) => x === item.value)
        this.params[type].splice(i, 1)
      } else {
        this.params[type].push(item.value)
        this.$set(this.params, type, this.params[type])
      }
      this.$forceUpdate()
    }
  }
}
</script>
<style lang="scss" scoped>
.order-filter {
  // height: 80vh;
  .headline {
    line-height: 90rpx;
    .canel {
      font-size: 28rpx;
      color: $u-tips-color;
    }
    .title {
      font-size: 32rpx;
    }
  }
  .content {
    // height: calc(80vh - 200rpx);
    height: calc(50vh - 200rpx);
    box-sizing: border-box;
    overflow: auto;
  }
  .group {
    padding: 0 12rpx 0 24rpx;
    margin-bottom: 12rpx;
    display: flex;
    &-title {
      width: 140rpx;
      color: #000000;
      font-size: 26rpx;
      font-weight: 600;
    }
    &-body {
      flex: 1;
      &_content {
        width: 100%;
      }
    }
    &-tag {
      color: #666666;
      background-color: #f5f5f5;
      font-size: 24rpx;
      text-align: center;
      padding: 12rpx 10rpx;
      margin-right: 10rpx;
      margin-bottom: 10rpx;
      border-radius: 40rpx;
      display: inline-block;
      width: calc(33.3% - 30rpx);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      &:last-child {
        margin-right: 0;
      }
      &.active {
        background-color: $u-type-primary-light;
        color: $u-primary;
      }
    }
    .timer {
      flex: 1;
    }
  }
  .show_all {
    font-size: 24rpx;
    color: $u-primary;
    text-decoration: underline;
  }
}
</style>
