<template>
  <el-dialog
    title="配置快递回复"
    :visible.sync="dialogVisible"
    width="600px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :append-to-body="true"
    :destroy-on-close="true"
    :loading="loading"
  >
    <el-form label-width="40px">
      <el-form-item
        v-for="(item, index) in textList"
        :key="index"
        :label="`${index + 1}.`"
      >
        <el-input
          type="textarea"
          v-model="item.content"
          maxlength="200"
          show-word-limit
          style="width: 460px;margin-right: 10px;"
        />
        <el-button
          type="danger"
          icon="el-icon-delete"
          circle
          @click="remove(index)"
        ></el-button>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="addData" v-if="textList.length < 10"
          >+继续添加</el-button
        >
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="saveData">保 存</el-button>
    </div>
  </el-dialog>
</template>
<script>
import {
  defineComponent,
  ref,
  reactive,
  onMounted,
  watch
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import useUserInfo from "@/hooks/useUserInfo";
export default defineComponent({
  setup(props, { emit }) {
    const dialogVisible = ref(false);
    const textList = ref([]);
    const loading = ref(false);
    const { orgId, orgNo, orgName } = useUserInfo();
    const openDialog = data => {
      if (data && data.length) {
        textList.value = data;
      } else {
        textList.value = [];
        addData();
      }
      dialogVisible.value = true;
    };
    const saveData = () => {
      loading.value = true;
      let params = [];
      textList.value.forEach((item, index) => {
        if (item.content.trim()) {
          item.sn = index;
          params.push(item);
        }
      });
      consumerSalesService
        .quickReplayModify(params)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            Message.success("保存成功");
            emit("confirm", params);
            dialogVisible.value = false;
          } else {
            Message.error(res.data.message || "保存失败");
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const addData = () => {
      textList.value.push({
        id: "",
        orgNo: orgNo.value,
        orgName: orgName.value,
        orgId: orgId.value,
        content: "",
        sn: -1
      });
    };
    const remove = index => {
      textList.value.splice(index, 1);
    };
    return {
      dialogVisible,
      loading,
      textList,
      saveData,
      addData,
      openDialog,
      remove
    };
  }
});
</script>
