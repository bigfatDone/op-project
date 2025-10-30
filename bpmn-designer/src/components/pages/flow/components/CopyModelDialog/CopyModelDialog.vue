<script>
import InputModelKey from "@/components/pages/flow/components/InputModelKey.vue";
import {ModelInfo, Tag} from "@/api";
export default {
  name: "CopyModelDialog",
  components: { InputModelKey },
  props: {
    modelInfo: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      copyVisible: false,
      fullscreenLoading: false,
      copyForm: {
        modelId: "",
        name: "",
        modelKey: ""
      },
      currentTags: []
    }
  },
  mounted() {
    this.show()
  },
  watch: {
    'copyForm.name': {
      deep: true,
      handler(val) {
        if (!val) {
          this.copyForm.modelKey = '';
        }
        this.$refs.inputModelKey.toPinYin(val);
      },
    },
  },
  methods: {
    async onsubmit() {
      if(!this.modelInfo.id) {
        return this.__Error("数据异常！缺少模型ID")
      }
      const reg = /^[A-Za-z0-9-\_]+$/;
      if(!reg.test(this.copyForm.modelKey)) {
        return this.__Error("模型key仅能包含字母、数字0-9、下划线_,横线-!")
      }
      const { status, message } = await this.$request().post(ModelInfo.copy, this.copyForm);
      if (!status) {
        return this.__Error(message || "保存失败!,请稍后再试试！")
      }
      this.$emit("returnValue", { status });
      this.copyVisible = false
    },
    onTag() {

    },
    show() {
      this.copyVisible = true
      this.copyForm.modelId = this.modelInfo.id
      console.log(this.modelInfo)
    }
  }
}
</script>

<template>
  <el-dialog
    title="复制模型"
    :visible.sync="copyVisible"
    width="480px"
    top="30vh"
    append-to-body
    :close-on-click-modal="false"
  >
    <div style="padding: 0 20px">
      <el-form :model="copyForm" ref="copyForm" label-width="100px">
        <el-form-item label="流程ID：">
          <el-input v-model="copyForm.modelId" readonly />
        </el-form-item>
        <el-form-item label="流程名称：">
          <el-input v-model="copyForm.name" />
        </el-form-item>
        <el-form-item label="识别编码：">
          <input-model-key ref="inputModelKey" v-model="copyForm.modelKey" />
        </el-form-item>
<!--        <el-form-item label="分类：">-->
<!--          <el-select-->
<!--            v-model="copyForm.category"-->
<!--            @change="onTag"-->
<!--            :disabled="!!copyForm.id"-->
<!--            filterable-->
<!--            placeholder="请选择分类"-->
<!--          >-->
<!--            <el-option v-for="item in currentTags" :key="item.code" :label="item.name" :value="item.code"> </el-option>-->
<!--          </el-select>-->
<!--        </el-form-item>-->
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button
        type="primary"
        @click="onsubmit"
        element-loading-text="拼命保存中"
        v-loading.fullscreen.lock="fullscreenLoading"
      >确 定</el-button
      >
      <el-button @click="copyVisible = false">取 消</el-button>
    </span>
  </el-dialog>
</template>

<style scoped lang="scss">

</style>
