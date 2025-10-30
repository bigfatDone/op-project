<template>
  <el-dialog
    width="35%"
    :title="title"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="form"
      :disabled="type == 'view'"
      label-position="right"
      label-width="160px"
      ref="eBookForm"
      :rules="rules"
      @submit.native.prevent
    >
      <el-row>
        <el-col :span="22">
          <el-form-item label="分类名称" prop="name">
            <el-input v-model="form.name"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div style="text-align: center;margin-top: 20px;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button
        type="primary"
        @click="handleSubmit"
        size="mini"
        v-if="type != 'view'"
        >确定</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, toRefs, onMounted, watch } from "vue-demi";
export default defineComponent({
  name: "AddClassify",
  props: {
    title: {
      type: String,
      default: () => ""
    },
    type: {
      type: String,
      default: () => ""
    },
    detail: {
      type: Object,
      default: () => ({})
    }
  },
  setup(props, { emit }) {
    const { type, detail, title } = toRefs(props);
    const dialogVisible = ref(true);
    const eBookForm = ref(null);
    const form = ref({
      name: ""
    });

    const rules = ref({
      name: [{ required: true, message: "请输入分类名称", trigger: "blur" }]
    });
    if (type.value === "edit") {
      form.value.name = detail.value.name;
    }
    function handleClose() {
      dialogVisible.value = false;
      emit("close");
    }
    function handleSubmit(params = {}) {
      eBookForm.value.validate(vaild => {
        if (vaild) {
          emit("returnValue", { ...form.value });
          handleClose();
        }
      });
    }
    return {
      form,
      rules,
      dialogVisible,
      eBookForm,
      handleClose,
      handleSubmit
    };
  }
});
</script>
