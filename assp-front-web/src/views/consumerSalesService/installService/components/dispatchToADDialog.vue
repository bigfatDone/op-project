<template>
  <el-dialog
    title="派单给服务商"
    :visible.sync="visiable"
    @close="cloeseDialog"
    width="600px"
    append-to-body
  >
    <el-form v-if="visiable">
      <el-input
        type="textarea"
        :rows="4"
        placeholder="请输入给外部服务商师傅的备注····"
        v-model="formData.remark"
        maxlength="200"
        show-word-limit
      />
      <div
        class="addValueButton"
        v-for="(item, index) in promptList"
        :key="index"
        @click="addPrompt(item)"
      >
        {{ item }}
      </div>
      <ht-form-item label="服务类型">
        <eip-select
          v-model="formData.serviceType"
          placeholder="请选择服务类型"
          permission="b"
          :selectlist="serviceTypeList"
        >
        </eip-select>
      </ht-form-item>
      <div class="submitMsg">
        <div>确认指派给<span class="orangeText">安得 AD</span>进行服务吗？</div>
      </div>
      <div style="text-align: center">
        <el-button @click="cloeseDialog">取消</el-button>
        <el-button type="primary" @click="submit">
          确定
        </el-button>
      </div>
    </el-form>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, onMounted, watch } from "@vue/composition-api";
import { Message, MessageBox, Notification } from "element-ui";
import EipSelect from "@/components/eipControl/EipSelect.vue";
import { installServiceTypes } from "../composables/dictionary";
export default defineComponent({
  components: {
    EipSelect
  },
  setup(props, { emit }) {
    const visiable = ref(false);
    const promptList = [
      "技术支持：欧铂丽+工程（上班时间8:30-12:00,13:30-17:00），电话：020-2919-9395",
      "技术支持：整装+广分（上班时间8:30-12:00,13:30-17:00），电话：020-2919-9324",
      "技术支持：零售（上班时间8:30-12:00,13:30-17:00），电话：020-2919-9397"
    ];
    const formData = ref({
      serviceType: "",
      remark: ""
    });
    const serviceTypeList = installServiceTypes;
    const addPrompt = text => {
      if (formData.value.remark.indexOf(text) == -1)
        formData.value.remark += text + "；\n";
    };
    const openPage = data => {
      visiable.value = true;
      formData.value.serviceType = data.serviceType;
      if (data.productData && data.productData.length > 0) {
        let remark = [];
        data.productData.forEach(item => {
          remark.push(
            `${item.productName}/ ${item.productModel}  数量：${item.productQty}`
          );
        });
        formData.value.remark = remark.join("，");
      }
    };
    const cloeseDialog = () => {
      visiable.value = false;
      formData.value = {
        serviceType: "",
        remark: ""
      };
    };
    const submit = () => {
      if (!formData.value.serviceType) {
        Message.error("请选择服务类型");
        return;
      }
      emit("submitForm", formData.value);
      cloeseDialog();
    };
    return {
      openPage,
      cloeseDialog,
      visiable,
      formData,
      serviceTypeList,
      addPrompt,
      promptList,
      submit
    };
  }
});
</script>
<style lang="scss" scoped>
.submitMsg {
  padding: 10px 20px 20px 20px;
  color: #333;
  .orangeText {
    color: rgba(245, 154, 35, 1);
  }
}
.addValueButton {
  cursor: pointer;
  width: 550px;
  padding: 0 10px;
  margin-top: 3px;
  background-color: #f5f5f5;
  font-size: 12px;
}
.addValueButton:hover {
  background-color: #eaeaea;
}
</style>
