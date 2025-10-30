<template>
  <el-form class="form"
           :model="searchForm"
           ref="searchForm"
           @submit.native.prevent>
    <template v-if="searchFields && searchFields.length">
      <el-form-item style="margin-bottom:0;margin-right: 20px"
                    v-for="(field, idx) in searchFields"
                    :key="idx" :label="field.label"
                    :prop="field.name"
                    :label-width="field.labelWidth || '120px'">
        <el-input
            type="text"
            :style="{width: field.inputWidth || '100%'}"
            v-model="searchForm[field.name]"
            @input="(val) => oninput(val, field.name)"
            clearable
            @clear="onclear"
            @keyup.enter.native="submit"
            :placeholder="`请输入${field.placeholder || field.label.replace('：', '')}`" >
        </el-input>
      </el-form-item>
      <el-button style="margin-right: 20px;" @click="reset" v-if="showReset">重置</el-button>
      <el-button type="primary" plain  @click="submit">搜索</el-button>
    </template>
    <el-input
        class="quick-search"
        v-model.lazy="searchForm.name"
        @keyup.enter.native="submit"
        @clear="onclear"
        placeholder="请输入关键字"
        ref="quickSearch"
        clearable
        v-else
    >
      <el-button
          slot="append"
          icon="el-icon-search"
          @click="submit"
      ></el-button>
    </el-input>
  </el-form>
</template>

<script>
export default {
  name: 'SearchBox',
  props: {
    searchFields: {
      type: Array,
      default: () => [],
    },
    showReset: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      searchForm: {},
    };
  },
  mounted() {
    this.searchFields.map((field) => {
      this.searchForm[field.name] = '';
    });
  },
  methods: {
    reset() {
      this.$refs.searchForm.resetFields();
      this.$emit('on-submit', this.searchForm);
      this.$forceUpdate();
    },
    submit() {
      this.$emit('on-submit', this.searchForm);
    },
    oninput(val, key) {
      this.$set(this.searchForm, key, val);
      this.$forceUpdate();
    },
    onclear() {
      this.$emit('on-submit', this.searchForm);
    },
  },
};
</script>

<style lang="scss" scoped>
.form {
  display: flex !important;
  .quick-search{
    width: 280px;
    ::v-deep .el-input__inner{
      height: 32px;
      line-height: 32px;
    }
  }
}
</style>
