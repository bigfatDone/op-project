<template>
  <div class="replenish">
    <form-content
      v-if="taskDetail"
      :formDetail="taskDetail"
      type="H5"
    ></form-content>
    <div style="height:100px"></div>
    <div class="replenish-footer">
      <van-button
        type="primary"
        size="normal"
        color="#f08519"
        plain
        class="replenish-footer-btn"
        @click="goBack()"
        >返回</van-button
      >
      <van-button
        type="primary"
        size="normal"
        color="#f08519"
        class="replenish-footer-btn"
        @click="onSubmit()"
        >提交补充内容</van-button
      >
    </div>
  </div>
</template>
<script>
import { defineComponent, onMounted, computed, ref } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Toast } from "vant";
import workflowApi from "@/api/miopFlowCenter";
import qualityFeedbackApi from "@/api/qualityFeedback";
import { getOnlineFormData } from "@oppein/op-web-form";
export default defineComponent({
  setup(props, { emit }) {
    const route = useRoute();
    const router = useRouter();

    const taskDetail = ref(null);

    function getDetail() {
      workflowApi
        .getInstanceDetail({
          id: route.query.instId,
          type: "H5"
        })
        .then(res => {
          setPermission(res.data.permission);
          taskDetail.value = res.data;
        });
    }
    async function onSubmit() {
      const formDataStr = await getOnlineFormData(true);
      const params = {
        bizId: route.query.businessKey,
        formData: Base64.encode(formDataStr),
        scenario: "MODIFY_SYNC"
      };
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
      const res = await qualityFeedbackApi
        .modifyForm(params)
        .finally(() => isLoading.clear());
      if (res.status) {
        Toast.success("提交补充内容成功");
        goBack();
      }
    }
    function goBack() {
      router.go(-1);
    }
    function setPermission(permission) {
      permission.table.dyfo_installation_feedback = {
        add: false,
        hidden: false,
        del: false,
        copy: false,
        required: false
      };
      permission.table.dyfo_special_apply = {
        add: false,
        hidden: false,
        del: false,
        copy: false,
        required: false
      };
      Object.keys(permission.fields).forEach(key => {
        Object.keys(permission.fields[key]).forEach(alia => {
          if (alia == "c_1713852704000_72059") {
            permission.fields[key][alia] = "n";
          } else if (
            [
              "attachments_one",
              "attachments_two",
              "attachments_three"
            ].includes(alia)
          ) {
            permission.fields[key][alia] = "w";
          } else if (alia == "attachments") {
            permission.fields[key][alia] = "b";
          } else {
            permission.fields[key][alia] = "r";
          }
        });
      });
    }

    getDetail();
    return {
      taskDetail,
      onSubmit,
      goBack
    };
  }
});
</script>
<style lang="scss" scoped>
.replenish {
  ::v-deep .form-content__container {
    box-sizing: border-box;
    padding: 0 1em;
  }
}
.replenish {
  &-content {
    padding: 0 10px;
  }
  &-footer {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 80px;
    position: fixed;
    bottom: 0;
    width: 100%;
    background-color: white;
    &-btn {
      border-radius: 5px;
      margin: 0 10px;
      height: 32px;
    }
  }
}
</style>
<style>
.start-toast-style {
  width: 60%;
}
.w-e-text {
  text-align: left;
}
</style>
