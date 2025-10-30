<template>
  <div v-loading="loading" class="done" :style="{ height: calHeight }">
    <flow-container v-if="showPage">
      <template #header>
        <flow-title
          :title="taskDetail && taskDetail.processInstanceName"
          :nodeName="taskDetail && taskDetail.taskName"
          :instId="instId"
          :taskId="taskId"
          toReader
        />
      </template>
      <template #form-content>
        <div>
          <template v-if="taskId">
            <form-content-no-title
              v-if="taskDetail"
              :formDetail="taskDetail"
              :readOnly="true"
            ></form-content-no-title>
          </template>
          <template v-else-if="instId">
            <form-content-no-title
              :instId="instId"
              :readOnly="true"
              toReader
              @onLoadDetail="onLoadDetail"
            >
            </form-content-no-title>
          </template>
          <flow-record
            :instId="instId"
            v-if="isGroup && taskDetail"
          ></flow-record>
        </div>
      </template>
      <template #form-diagram>
        <div>
          <flow-diagram :instId="instId" v-if="taskDetail"></flow-diagram>
        </div>
      </template>
      <template #footer>
        <div class="done-footer">
          <el-button class="form-box__back" @click="back">返回</el-button>
        </div>
        <flow-action
          v-if="taskDetail"
          :taskId="taskId"
          :instId="instId"
          :taskDetail="taskDetail"
          v-show="false"
        ></flow-action>
      </template>
    </flow-container>
  </div>
</template>
<script>
import miopFlowCenter from "../../api/flowCenter";
import { defineComponent, nextTick, onMounted, ref } from "vue-demi";
import { useToMobilePage } from "@/hooks/useToMobilePage.js";
import { useRoute } from "@/hooks/useVueApi.js";
export default defineComponent({
  setup() {
    const route = useRoute();
    // 计算当前组件可以使用的高度
    const calHeight = ref("auto");
    onMounted(() => {
      nextTick(() => {
        const donePage = document.querySelector(".done");
        if (!donePage) return;
        const top = donePage.offsetTop;
        calHeight.value = window.innerHeight - top - 16 + "px";
      });
    });

    useToMobilePage(
      process.env.VUE_APP_ASSP_MOBILE + `/flowDone?instId=${route.query.instId}`
    );

    return {
      calHeight
    };
  },
  data() {
    return {
      instId: "",
      procDefKey: "",
      taskId: "",
      isGroup: true,
      loading: false,
      taskDetail: null,
      showPage: false
    };
  },
  async created() {
    this.instId = this.$route.query.instId;
    this.procDefKey = this.$route.query.procDefKey;
    this.taskId = this.$route.query.taskId;
    let user = JSON.parse(sessionStorage.getItem("currentUser"));
    this.isGroup = user.attributes.orgId == "1";

    // 如果没有taskId，直接设置loading为true，等待onLoadDetail回调
    if (!this.taskId) {
      this.loading = true;
      this.showPage = true;
    } else {
      this.handleErrorTaskId();
    }
  },
  methods: {
    back() {
      this.$router.go(-1);
    },
    onLoadDetail(val) {
      this.taskDetail = val;
      this.loading = false;
    },
    async handleErrorTaskId() {
      this.loading = true;
      try {
        const res = await miopFlowCenter.getTaskDetail({
          id: this.taskId,
          type: "PC"
        });
        // FIXME: 兼容一下刷数报错
        if (res.code === "117008") {
          const _taskId = this.taskId;
          this.taskId = this.instId;
          this.instId = _taskId;
          const res = await miopFlowCenter.getTaskDetail({
            id: this.taskId,
            type: "PC"
          });
          this.taskDetail = res.data;
          this.showPage = true;
        } else {
          this.taskDetail = res.data;
          this.showPage = true;
        }
      } catch (error) {
        console.error("获取任务详情失败:", error);
        this.showPage = true;
      } finally {
        this.loading = false;
      }
    }
  }
});
</script>
<style scope>
.done {
  padding: 0px 8px;
}
.done-footer {
  margin-top: 10px;
}
</style>
