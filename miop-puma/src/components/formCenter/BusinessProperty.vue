<template>
  <el-form data-vv-scope="field" size="small" inline>
    <ht-form-item label="" label-width="100px">
      <el-row>
        <el-switch v-model="field.options.canEdit" active-text="可编辑控件" style="margin-left: 10px"></el-switch>
        <el-switch v-model="field.options.canHide" active-text="可隐藏控件" style="margin-left: 10px"></el-switch>
        <el-switch
          v-model="field.options.cannotConfig"
          active-text="不可配置控件"
          style="margin-left: 10px"
        ></el-switch>
      </el-row>
      <!-- select组件额外字段 -->
      <el-row :gutter="10">
        <el-col :span="24">
          <span>选项来源字典:</span>
          <el-input v-model="field.options.fromDicType" class="w-full"></el-input>
        </el-col>
      </el-row>
    </ht-form-item>
  </el-form>
</template>

<script>
import { Base64 } from 'js-base64'
export default {
  name: 'advabced-property',
  props: ['data', 'mainBoFields', 'allBoData', 'boDefData', 'fieldIndexData'],
  components: {},
  data() {
    return {
      field: this.data,
    }
  },
  mounted() {},
  methods: {},
  watch: {
    data: {
      handler(val) {
        this.field = val
      },
      deep: true,
      immediate: true,
    },
    field: {
      handler(val) {
        this.$emit('update:data', val)
      },
      deep: true,
      immediate: true,
    },
  },
}
</script>
<style lang="scss" scoped></style>
