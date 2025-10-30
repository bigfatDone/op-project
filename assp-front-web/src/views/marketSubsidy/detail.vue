<template>
  <el-main class="activity-page">
    <div class="menu-header">
      <div class="left">
        <el-button @click="goBack" size="mini">返回</el-button>
        <h4 v-if="!isView">{{ isAdd ? "新建" : "编辑" }}补贴项目</h4>
      </div>
      <el-steps :active="active" align-center class="step-wrap">
        <el-step
          class="step"
          v-for="item in currentRouteList"
          :key="item.currentStep"
          :title="item.desc"
          @click.native="handleSelect(item.currentStep, item)"
        ></el-step>
      </el-steps>
    </div>
    <transition>
      <keep-alive>
        <router-view
          @onTypeChange="onTypeChange"
          :key="$route.fullPath"
        ></router-view>
      </keep-alive>
    </transition>
  </el-main>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect.vue";
import OnlineForm from "@/components/flow/OnlineForm.vue";

export default {
  name: "marketSubsidyDetail",
  props: ["action"],
  data() {
    return {
      isAdd: false,
      isView: false,
      active: 0,
      currentRouteList: [],
      routeList: [
        {
          desc: "设置基本属性",
          currentStep: "one",
          previousStep: "",
          disabled: false
        },
        {
          desc: "设置填报模板",
          currentStep: "two",
          previousStep: "one",
          disabled: true
        },
        {
          desc: "设置表单规则",
          currentStep: "four",
          previousStep: "two",
          disabled: true
        },
        {
          desc: "设置审批流程",
          currentStep: "three",
          previousStep: "four",
          disabled: true
        }
      ],
      stepList: {
        one: 0,
        two: 1,
        four: 2,
        three: 3
      }
    };
  },
  components: { OnlineForm, SubsidySelect },
  watch: {
    $route: {
      handler(val) {
        this.onRouteChange();
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    onRouteChange() {
      this.active = this.stepList[this.$route.params.step];
      this.isAdd = ["add", "edit"].includes(this.$route.params.action);
      this.isView = ["view", "audit"].includes(this.$route.params.action);
      if (this.isView) {
        // 查看时，可自由跳转
        this.currentRouteList.map(item => {
          item.disabled = false;
          return item;
        });
      } else {
        this.currentRouteList.map(item => {
          // 当前路由 显示出来 disable 为 false
          item.disabled = item.currentStep !== this.$route.params.step;
          return item;
        });
      }
    },
    onTypeChange(type) {
      if (this.$route.query.isView) {
        // 查看制度入口, 去掉审核流程
        this.routeList = this.routeList.filter(item => {
          return item.desc != "设置审批流程";
        });
      }
      if (type == 11 || type == 12) {
        this.currentRouteList = this.routeList.filter(item => {
          return item.desc !== "设置表单规则";
        });
      } else {
        this.currentRouteList = this.routeList.filter(item => {
          return true;
        });
      }
      this.onRouteChange();
    },
    handleSelect(key, item) {
      if (item.disabled) return;
      this.active = this.stepList[key];
      if (this.isAdd) return;
      const query = this.$route.query;
      this.$router.push({
        path: `/marketSubsidyDetail/${this.$route.params.action}/${key}/${key}`,
        query
      });
    },
    goBack() {
      // 有返回按钮有三种逻辑
      // 1、在制度编辑页面时，直接返回back
      if (this.active === 0) {
        // 设置审批页面 返回 列表页
        this.$router.replace({
          name: "marketSubsidyList"
        });
        return;
      }
      // 2、返回到列表：在查看、审批和配置工作流的情况下，点击返回按钮直接返回到列表页
      if (
        !this.isAdd ||
        this.active === 4 ||
        this.$route.query.flowEdit ||
        this.$route.query.isBack
      ) {
        // 设置审批页面 返回 列表页
        this.$router.replace({
          name: "marketSubsidyList"
        });
        return;
      }
      // 3、返回到上一步：在修改场景下，返回按钮的逻辑是返回到上一步，如果没上一步，直接返回到列表页
      const goBackObject = this.routeList.reduce((prev, cur) => {
        if (cur.currentStep === this.$route.params.step) {
          prev = cur;
        }
        return prev;
      }, {});
      const query = this.$route.query;
      if (goBackObject.previousStep) {
        this.$router.push({
          path: `/marketSubsidyDetail/${this.$route.params.action}/${goBackObject.previousStep}/${goBackObject.previousStep}`,
          query
        });
      } else {
        this.$router.push({
          name: "marketSubsidyList"
        });
      }
    }
  },
  created() {
    this.onTypeChange();
  },
  mounted() {}
};
</script>

<style lang="stylus" scoped>
.step-wrap {
  width: 100%
}
.step:hover {
  cursor pointer
}
.menu-header {
  min-width:1080px; margin: 0px auto 0; background-color: #fff;
  display: flex;
  .left {
    display: flex;
    width: 200px;
    align-items: flex-start;
    .el-button {
      margin-right: 35px;
      margin-top: 13px;
    }
  }
  .el-menu-project {
    flex:1;
    border-bottom: none;
    height: 38px;
    line-height: 38px;
    display: flex;
    justify-content: space-around;
    .el-menu-item {
      height: 38px;
      line-height: 38px;
      &.is-active {
        border: none;
        color: green;
      }
    }
  }
}
</style>
