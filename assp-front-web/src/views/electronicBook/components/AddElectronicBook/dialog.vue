<template>
  <el-dialog
    width="50%"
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
      label-width="200px"
      ref="eBookForm"
      :rules="rules"
      @submit.native.prevent
    >
      <el-row>
        <el-col :span="22">
          <el-form-item label="电子书籍名称" prop="name">
            <el-input v-model="form.name"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item label="分类" prop="categoryId">
            <el-cascader
              style="width:100%;"
              v-model="form.categoryId"
              :options="classifyTree"
              :props="{ checkStrictly: true, label: 'name', value: 'id' }"
              clearable
              ref="classifyTreeRef"
            ></el-cascader>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item label="有效时间" prop="startDt">
            <el-date-picker
              v-model="activeTime"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd HH:mm:ss"
              @change="onDateChange"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item label="接收范围" prop="receiver">
            <EipUserAllSelector
              @getMessageToGrand="getMessageToGrand"
              ref="userSelect"
              v-model="form.receiver"
              all-classify
              :permission="type == 'view' ? 'r' : 'w'"
              :tabsConfig="[
                'oppein_department',
                'oppein_person',
                'agent_position',
                'agent_market'
              ]"
            ></EipUserAllSelector>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item label="书籍描述" prop="content">
            <el-input
              v-model="form.content"
              type="textarea"
              :rows="2"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item label="附件类型" prop="attachType">
            <el-radio-group v-model="form.attachType" @change="changeType">
              <el-radio label="SINGLE">单个附件</el-radio>
              <el-radio label="MULTIPLE">多个附件</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item label="附件" prop="attachments">
            <div v-if="form.attachType == 'MULTIPLE'">
              <div style="font-size: 12px;color: #606060;">
                支持PDF/JPG/PNG格式，最多30个文件，文件大小需小于100MB
              </div>
              <op-file-upload
                appCode="ASSP"
                subAppCode="ASSPPC001"
                sysPlatForm="ASSP"
                v-model="form.attachments"
                size="small"
                list-type="text"
                multi-part
                multiple
                :max-size="100"
                :max-length="30"
                accept="pdf,jpg,png"
                business-type="apply"
                :is-pause="true"
                :is-download="false"
                :is-preview="false"
                :is-delete="type != 'view'"
              ></op-file-upload>
            </div>
            <div v-else>
              <div style="font-size: 12px;color: #606060;">
                支持PDF格式，单个文档小于1GB
              </div>
              <op-file-upload
                appCode="ASSP"
                subAppCode="ASSPPC001"
                sysPlatForm="ASSP"
                v-model="form.attachments"
                size="small"
                list-type="text"
                multi-part
                :max-size="1024"
                :max-length="1"
                accept="pdf"
                business-type="apply"
                :is-pause="true"
                :is-download="false"
                :is-preview="false"
                :is-delete="type != 'view'"
              ></op-file-upload>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button
        @click="handleSubmit({ status: 0 })"
        size="mini"
        type="success"
        v-if="type == 'add'"
        >保存草稿</el-button
      >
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
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector";
import moment from "moment";
export default defineComponent({
  name: "AddElectronicBook",
  components: {
    EipUserAllSelector
  },
  props: {
    type: {
      type: String,
      default: () => ""
    },
    title: {
      type: String,
      default: () => ""
    },
    detail: {
      type: Object,
      default: () => ({})
    },
    classifyTree: {
      type: Array,
      default: () => []
    }
  },
  setup(props, { emit }) {
    const { type, detail, title, classifyTree } = toRefs(props);
    const dialogVisible = ref(true);
    const eBookForm = ref(null);
    const classifyTreeRef = ref(null);
    const activeTime = ref([]);
    const form = ref({
      name: "",
      categoryId: "",
      categoryName: "",
      startDt: "",
      endDt: "",
      content: "",
      receiver: {},
      id: "",
      status: "",
      attachType: "SINGLE",
      attachments: []
    });
    let validatePass = (rule, value, callback) => {
      let str = JSON.stringify(value);
      if (!value || str == "{}") {
        callback(new Error("请选择接收范围"));
      } else {
        let hasVal = false;
        for (let key in value) {
          if (value[key] && value[key].length > 0) {
            hasVal = true;
            break;
          }
        }
        if (hasVal) {
          callback();
        } else {
          callback(new Error("请选择接收范围"));
        }
      }
    };
    const rules = ref({
      name: [
        { required: true, message: "请输入电子书籍名称", trigger: "blur" }
      ],
      startDt: [{ required: true, message: "请选择有效时间", trigger: "blur" }],
      type: [{ required: true, message: "请选择附件类型", trigger: "change" }],
      categoryId: [
        { required: true, message: "请选择分类", trigger: "change" }
      ],
      receiver: [
        {
          required: true,
          validator: validatePass,
          trigger: ["change", "blur"]
        }
      ],
      attachments: [
        { required: true, message: "请上传附件", trigger: ["change", "blur"] }
      ]
    });
    if (type.value === "edit" || type.value === "view") {
      Object.keys(form.value).forEach(key => {
        if (detail.value[key]) form.value[key] = detail.value[key];
        // if (key == "categoryId" && detail.value[key]) {
        //   debugger
        //   form.value[key] = [detail.value[key]];
        // }
      });
      if (detail.value.startDt)
        activeTime.value = [
          moment(detail.value.startDt).format("YYYY-MM-DD HH:mm:ss"),
          moment(detail.value.endDt).format("YYYY-MM-DD HH:mm:ss")
        ];
      if (detail.value.receiver)
        form.value.receiver = JSON.parse(detail.value.receiver);
      if (detail.value.attachments && detail.value.attachments != "null") {
        form.value.attachments = JSON.parse(detail.value.attachments);
      } else {
        form.value.attachments = [];
      }
    }
    function onDateChange(value) {
      form.value.startDt = (value && value[0]) || "";
      form.value.endDt = (value && value[1]) || "";
    }
    function handleClose() {
      dialogVisible.value = false;
      emit("close");
    }
    function handleSubmit(params = {}) {
      eBookForm.value.validate(vaild => {
        if (vaild) {
          if (Array.isArray(form.value.categoryId)) {
            form.value.categoryId =
              form.value.categoryId[form.value.categoryId.length - 1];
          }
          form.value.categoryName = classifyTreeRef.value.inputValue;
          emit("returnValue", { ...form.value, ...params });
          handleClose();
        }
      });
    }
    watch(
      () => form.value.receiver,
      val => {
        eBookForm.value.validateField("receiver");
      }
    );
    function changeType() {
      form.value.attachments = [];
    }
    function getMessageToGrand() {
      debugger
    }
    return {
      form,
      rules,
      activeTime,
      onDateChange,
      dialogVisible,
      eBookForm,
      classifyTreeRef,
      handleClose,
      handleSubmit,
      changeType,
      classifyTree,
      getMessageToGrand
    };
  }
});
</script>
