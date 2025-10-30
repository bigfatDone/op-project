<template>
  <view class="card">
    <view class="card-content">
      <span class="card-blue" @click="open" v-if="type === 'edit'">选择快捷语</span>
      <u--textarea v-model="value" placeholder="请输入内容" border="none" @input="inputText" :disabled="type !== 'edit'"></u--textarea>
    </view>
    <!-- <view class="op-flex">
      <view class="op-flex-1">语音描述问题</view>
      <view class="op-flex-1">
        <sl-recorder :value="audioAttachment"></sl-recorder>
      </view>
    </view> -->
    <u-picker :show="show" :columns="columns" @confirm="confirm" @cancel="show = false"></u-picker>
  </view>
</template>
<script>
export default {
  props: {
    category: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'edit'
    },
    info: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      value: '',
      show: false,
      audioAttachment: [],
      columnsAll: [],
      columns: []
      // columns: [['门板问题', '趟门问题', '柜身问题', '五金配件问题', '其他类']]
    }
  },
  watch: {
    info: {
      immediate: true,
      handler() {
        this.value = this.info
      }
    }
  },
  mounted() {
    if (this.columnsAll.length) {
      this.getColumns()
    } else {
      this.getDictListByConToPost()
    }
  },
  methods: {
    open() {
      this.getColumns()
      console.log(this.category)
      this.show = true
    },
    getColumns() {
      if (this.category) {
        const find = this.columnsAll.find((e) => e.value === this.category)
        this.columns = find ? [find.children.map((item) => item.label)] : []
      }
    },
    // 获取问题快捷语
    async getDictListByConToPost() {
      const { status, data } = await this.$http('substituteRepair/getDictListByConToPost', {
        code: 'ROOT_MTDS_personal_center_questions'
      })
      if (status) {
        this.columnsAll = data.length ? data[0].children : []
        this.getColumns()
      }
    },
    confirm(e) {
      if (e.value) {
        this.value = '#' + e.value.join('') + '#'
        this.$emit('confirmDesc', this.value)
      }
      this.show = false
    },
    inputText(e) {
      if (e) {
        this.$emit('confirmDesc', e)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.card {
  &-content {
    min-width: 500rpx;
    border: 1rpx solid #d6d7d9;
    border-radius: 10rpx;
    padding: 10rpx;
    margin-bottom: 10rpx;
  }
  &-blue {
    color: #4378ff;
  }
}
</style>
