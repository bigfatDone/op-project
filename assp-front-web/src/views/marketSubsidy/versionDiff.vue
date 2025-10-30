<template>
  <div v-if="projectId">
    <el-button @click="goBack" size="mini">返回</el-button>
    <diff-version
      :formKey="formKey"
      :projectId="projectId"
      :oldProjectId="oldProjectId"
    ></diff-version>
  </div>
</template>
<script>
import { defineComponent } from "vue-demi";

export default defineComponent({
  data() {
    return {
      formKey: "",
      projectId: "",
      oldProjectId: ""
    };
  },
  methods: {
    goBack() {
      this.$router.back();
    },
    search() {
      let projectId = this.$route.query.projectId;
      this.$store
        .dispatch("subsidyMarketing/getAllApproveListById", {
          id: projectId
        })
        .then(res => {
          if (res.status) {
            const current = res.data.data.find(
              item => item.projectId == projectId
            );
            const version = current.projectVersion - 1;
            this.projectId = projectId;
            if (version > 0) {
              const old = res.data.data.find(
                item => item.projectVersion == version
              );
              this.oldProjectId = old.projectId;
            }
          }
        });
    }
  },
  created() {
    // this.formKey = "opobnmc_zxypbtform_2023";
    this.formKey = this.$route.query.formKey;
    this.search();
  }
});
</script>
<style lang="scss" scoped></style>
