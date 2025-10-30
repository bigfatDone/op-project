<template>
  <div class="oa-info">
    <HeaderBar>
      <span slot="title">{{ currentDataType.title || "制度审核" }}</span>
    </HeaderBar>
    <div class="content">
      <p>
        由于{{
          currentDataType.title || "制度审核"
        }}涉及内容较多，请通过以下两种方式
        <span style="color: red;">登陆PC端</span>审核：
      </p>
      <p>1、{{ currentDataType.step1 }}</p>
      <p>
        2、登陆{{ currentDataType.system }}（
        <span style="user-select:all">{{ currentDataType.url }}</span
        >） ，{{ currentDataType.step2 }}
      </p>
    </div>
  </div>
</template>
<script>
export default {
  name: "oaInstitutionExamine",
  data() {
    return {
      dataType: "-1",
      dataTypeList: {
        "2": {
          title: "制度审核",
          step1: "登陆ASSP，在左侧菜单“任务中心”中进入；",
          system: "ASSP系统",
          url: "https://assp.oppein.com",
          step2: "在待办任务进入。"
        },
        "4": {
          title: "通知公告",
          step1: "登陆ASSP，在左侧菜单“任务中心”中进入；",
          system: "ASSP系统",
          url: "https://assp.oppein.com",
          step2: "在待办任务进入。"
        },
        "5": {
          title: "客诉工单",
          step1: "登陆ASSP，在左侧菜单“任务中心”中进入；",
          system: "ASSP系统",
          url: "https://assp.oppein.com",
          step2: "在待办任务进入。"
        },
        "-1": {
          title: "制度审核",
          step1: "登陆OA，在右下角“营销待办”中进入；",
          system: "ASSP系统",
          url: "https://assp.oppein.com",
          step2: "在任务中心进入。"
        }
      },
      currentDataType: {}
    };
  },
  created() {
    this.dataType = this.$route.query.dataType || "-1";
    this.currentDataType = this.dataTypeList[this.dataType];
  }
};
</script>
<style lang="scss" scoped>
.content {
  padding: 1em;
  font-size: 16px;
}
</style>
