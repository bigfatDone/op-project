<template>
  <el-container class="asspHome">
    <el-main>
      <div class="tab-bar">
        <HeaderBar> <span slot="title">经销商退出管理</span> </HeaderBar>
        <el-container>
          <el-header style="text-align: center;height: 100px;padding: 10px 0">
            <el-row style="margin-top: 12px">
              <el-col :span="12">
                <el-container>
                  <el-header style="height: 45px">
                    <van-image
                      @click="toProcessPage()"
                      width="50"
                      height="40"
                      src="/img/icon_add.png"
                    />
                  </el-header>
                  <el-main> 发起申请 </el-main>
                </el-container>
              </el-col>
              <el-col :span="12">
                <el-container>
                  <el-header style="height: 45px">
                    <van-image
                      @click="toRecordPage()"
                      width="50"
                      height="40"
                      src="/img/icon_record.png"
                    />
                  </el-header>
                  <el-main> 申请记录 </el-main>
                </el-container>
              </el-col>
            </el-row>
          </el-header>
          <el-main>
            <MyFlowPortal type="dealerExit" />
          </el-main>
        </el-container>
      </div>
    </el-main>
  </el-container>
</template>
<script>
const MyFlowPortal = () => import("@/components/flow/MyFlowPortal.vue");
export default {
  components: {
    MyFlowPortal
  },
  data() {
    return {
      subtractHeight: 50
    };
  },
  created() {
    this.subtractHeight = 150;
    if (this.$asspMobileUtils.getWin().isWechat) {
      this.subtractHeight -= 44;
    }
  },
  methods: {
    toProcessPage() {
      this.$router.push({
        path: "/groupInvestment/dealerExitProcess"
      });
    },
    toRecordPage() {
      this.$router.push({
        path: "/groupInvestment/dealerExitRecord"
      });
    }
  }
};
</script>
<style lang="scss">
.asspHome {
  .van-tabbar--fixed {
    position: fixed !important;
  }
}
</style>
