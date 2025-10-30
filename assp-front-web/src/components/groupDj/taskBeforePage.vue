<template>
  <div>
    <task
      :leaderId="leaderId"
      :taskId="$route.params.taskId"
      :instId="$route.params.instId"
      :type="$route.params.type"
    ></task>
    <!-- <djTask
      v-else-if="routeType === 'djTask'"
      :leaderId="leaderId"
      :taskId="$route.params.taskId"
      :instId="$route.params.instId"
      :type="$route.params.type"
      :isNewDJ="true"
    ></djTask>
    <accountTask
      v-else-if="routeType === 'accountTask'"
      :leaderId="leaderId"
      :taskId="$route.params.taskId"
      :instId="$route.params.instId"
      :type="$route.params.type"
      :isNewDJ="true"
      :djOrderIdkey="djOrderIdkey"
    ></accountTask> -->
  </div>
</template>

<script>
import task from "@/components/flow/task.vue";
// import djTask from "@/components/groupDj/task.vue";
// import accountTask from "@/components/groupDj/accountTask.vue";
export default {
  name: "taskBeforePage",
  components: {
    task,
    // djTask,
    // accountTask
  },
  data() {
    return {
      routeType: "task",
      djOrderIdkey: "",
      leaderId: "0"
    };
  },
  mounted() {
    this.$http
      .get("${portal}/flow/def/v1/getBpmdefByInstOrTask", {
        taskId: this.$route.params.taskId,
        instId: this.$route.params.instId
      })
      .then(res => {
        if (res.status === 200 && res.data) {
          if (
            res.data.extProperty &&
            res.data.extProperty.length &&
            res.data.extProperty[1]
          ) {
            if (res.data.extProperty[0]) {
              this.djOrderIdkey = res.data.extProperty[0].name;
            }
            if (res.data.extProperty[1]) {
              this.routeType = res.data.extProperty[1].name;
            }

            // FIXME: 这里飞书拼接参数出现/0&xxxx&xxxx，导致leaderId获取不到0
            if (this.$route.params.leaderId) {
              this.leaderId = this.$route.params.leaderId.split("&")[0];
            }
          }
        }
      });
  },
  beforeRouteLeave(to, from, next) {
    // 删除表单脚本的缓存
    // 展示设计点将
    sessionStorage.removeItem("eipDialogValid");
    sessionStorage.removeItem("eipDialogConfirm");
    next();
  }
};
</script>

<style scoped></style>
