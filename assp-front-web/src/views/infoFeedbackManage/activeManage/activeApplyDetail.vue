<template>
  <div class="editInfoTemplate" v-loading.fullscreen.lock="fullscreenLoading">
    <form-content v-if="detail" :formDetail="detail" :readOnly="true">
      <template #headLeft>
        <el-button @click="$router.back()">返回</el-button>
      </template>
    </form-content>
    <flow-record
      :instId="workflowId"
      v-if="detail && isGroup"
    ></flow-record>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted } from "vue-demi";
import goBackHeader from "../components/goBackHeader";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import req from "@/request";
const infoFeedback = req.getContext().infoFeedback;

export default defineComponent({
  name: "activeApplyDetail",
  components: {
    goBackHeader
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const fullscreenLoading = ref(false);
    const detail = ref();
    const isGroup = ref();
    const workflowId = ref(null);

    onMounted(() => {
      workflowId.value = route.query.workflowId;
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      isGroup.value = user.attributes.orgId == "1";
      fetchProcessInstanceDetail();
    });

    async function fetchProcessInstanceDetail() {
      const { status, data } = await req
        .get(`${infoFeedback}/activityInstance/processInstanceDetail`, {
          id: route.query.id,
          clientType: "PC"
        })
        .then(res => res.data);
      if (status) {
        detail.value = data;
      }
    }

    return {
      router,
      fullscreenLoading,
      detail,
      isGroup,
      workflowId
    };
  }
});
</script>

<style lang="scss" scoped>
.card-title {
  position: relative;
  padding-left: 8px;
  font-size: 16px;
  &::before {
    position: absolute;
    content: "";
    top: 0;
    left: 0;
    height: 16px;
    width: 4px;
    display: inline-block;
    background-color: var(--primary-color)ff;
  }
}
</style>
