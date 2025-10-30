<template>
  <div class="opinion-text">
    <div class="container">
      <el-input
        v-model="text"
        placeholder="请输入审批意见"
        type="textarea"
        :autosize="{ minRows: 1, maxRows: 12 }"
      ></el-input>
      <div class="common-words">
        <div>
          <span>常用语：</span>
          <el-tag type="info" class="tag" v-for="item of tagsList" :key="item" @click="clickWords(item)">{{
            item
          }}</el-tag>
        </div>
        <span style="text-align: right"> {{ textNum }}/500</span>
      </div>
    </div>
  </div>
</template>
<script>
import { isString } from '@/helper/utils'

export default {
  props: ['value'],
  data() {
    return {
      tagsList: ['请后面的同事审批', '我不同意', '确认通过'],
    }
  },
  computed: {
    text: {
      set(val) {
        if (isString(val) && val.length <= 500) {
          this.$emit('input', val)
        }
      },
      get() {
        return this.value
      },
    },
    textNum() {
      return this.text ? this.text.length : 0
    },
  },
  methods: {
    clickWords(word) {
      this.text += word
    },
  },
}
</script>
<style lang="scss" scoped>
.opinion-text {
  ::v-deep .el-textarea__inner {
    border-color: transparent;
  }
  .title {
    margin-bottom: 4px;
  }
  .container {
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    .common-words {
      padding: 8px 12px;
      display: flex;
      align-items: center;
      > div {
        flex: 1;
      }
      span {
        flex-shrink: 0;
        font-size: 12px;
      }
      .tag {
        margin-right: 6px;
        cursor: pointer;
      }
    }
  }
}
</style>
