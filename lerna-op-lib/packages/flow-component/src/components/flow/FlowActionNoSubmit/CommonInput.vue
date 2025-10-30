<template>
  <el-form-item label-width="120px" :label="labelName" prop="content">
    <el-input
      type="textarea"
      v-model="comment"
      @input="onInput"
      clearable
    ></el-input>
    <div class="convenient-action">
      常用语：
      <el-tag
        v-for="word in commonWords"
        :key="word"
        @click="comment += word"
        >{{ word }}</el-tag
      >
      <span class="max">{{ comment.length }}/500</span>
    </div>
  </el-form-item>
</template>

<script>
export default {
  name: 'CommonInput',
  props: {
    value: String,
    labelName: {
      type: String,
      default: '处理意见:',
    },
  },
  data() {
    return {
      commonWords: ['请后面的同事审批', '我不同意', '确认通过'],
      comment: '',
    }
  },
  watch: {
    comment: {
      deep: true,
      handler: function(val) {
        this.$emit('input', val)
      },
    },
    value: {
      deep: true,
      handler: function(val) {
        this.comment = val
      },
    },
  },
  methods: {
    onInput(e) {
      console.log(e)
    },
  },
}
</script>

<style lang="scss" scoped>
.convenient-action {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  flex-wrap: wrap;
  height: 40px;
  .max {
    margin-left: auto;
  }
}
.el-tag {
  cursor: pointer;
  margin-right: 10px;
}
</style>
