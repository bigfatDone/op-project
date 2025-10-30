<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">签署流程进度</span>
      </HeaderBar>
    </van-sticky>
    <el-form label-width="100px">
      <el-form-item label="流程名称："
        >{{ signProcessObj.flowName }}
      </el-form-item>
      <el-form-item label="文档份数："
        >{{ signProcessObj.docNum }}
      </el-form-item>
      <el-form-item label="文档名称："
        >{{ signProcessObj.docNames }}
      </el-form-item>
      <el-form-item label="附件份数：">
        {{ signProcessObj.attachmentNum }}</el-form-item
      >
      <el-form-item label="签署用时："
        ><span v-if="signProcessObj.signTimeCost">{{
          formatDuring(signProcessObj.signTimeCost)
        }}</span>
      </el-form-item>
      <el-form-item label="签署进度：">
        <el-timeline>
          <el-timeline-item color="green" v-if="signProcessObj.initiator">
            <el-card>
              <div style="display: flex; align-items: center">
                <div
                  class="el-icon-circle-plus"
                  :style="`font-size: 40px;color: green;padding-right: 10px`"
                ></div>
                <div>
                  <div>
                    <span>{{ signProcessObj.initiator.initiatorName }} </span
                    ><el-tag>发起</el-tag>
                  </div>
                  <div>
                    {{ signProcessObj.initiator.initiateTime }}
                  </div>
                </div>
              </div>
            </el-card>
          </el-timeline-item>
          <el-timeline-item
            v-for="item in signProcessObj.signerMap"
            :color="getSignStatus(item)"
          >
            <el-card v-for="(signer, index) in item" :key="index">
              <div style="display: flex; align-items: center">
                <div
                  :class="
                    signer.signStatus === '2'
                      ? 'el-icon-success'
                      : 'el-icon-remove'
                  "
                  :style="
                    `font-size: 40px;color: ${
                      signer.signStatus === '2' ? 'green' : '#ddd'
                    };padding-right: 10px`
                  "
                ></div>
                <div>
                  <div>
                    <span
                      >{{
                        signer.authorizationOrganizeName || signer.accountName
                      }} </span
                    ><el-tag>{{
                      signer.signStatus === "2" ? "已签" : "未签"
                    }}</el-tag>
                  </div>
                  <div>{{ signer.signTime }}</div>
                </div>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </el-form-item>
      <el-form-item label="状态"
        ><el-tag>{{ getFlowStatusLabel() }}</el-tag>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import req from "@/request";
export default {
  name: "eleSignProcess",
  data() {
    return {
      signProcessObj: {},
      flowStatusMap: {
        0: "草稿",
        1: "签署中",
        2: "签署完成",
        3: "撤销",
        4: "终止",
        5: "过期",
        6: "删除",
        7: "拒签",
        8: "已作废",
        9: "已归档",
        10: "预盖章"
      },
      forzenStatusMap: {
        0: "正常",
        1: "已冻结",
        2: "已冻结"
      }
    };
  },
  mounted() {
    this.getSignProcessObj();
  },
  methods: {
    async getSignProcessObj() {
      const { status, data } = await req.get(
        `${window.apiageway}/comprehensive/elec/contract/pub/instance/signDetail/` +
          this.$route.query.detailId
      );
      if (status) {
        this.signProcessObj = data.data;
      }
    },
    getSignStatus(data) {
      let signStatus = "";
      const signStatusedList = data.filter(x => x.signStatus === "2");
      if (signStatusedList.length) {
        signStatus = "green";
      }
      return signStatus;
    },
    formatDuring(mss) {
      let days = Math.floor(mss / (1000 * 60 * 60 * 24));
      let hours = Math.floor((mss % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      let minutes = Math.floor((mss % (1000 * 60 * 60)) / (1000 * 60));
      let seconds = Math.round((mss % (1000 * 60)) / 1000);
      return days + "天" + hours + "小时" + minutes + "分" + seconds + "秒";
    },
    getFlowStatusLabel() {
      const flowStatus = Number(this.signProcessObj.flowStatus);
      const forzenStatus = Number(this.signProcessObj.forzenStatus);
      if (flowStatus === 8 || forzenStatus === 0) {
        return this.flowStatusMap[flowStatus];
      } else {
        return this.forzenStatusMap[forzenStatus];
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  ::v-deep .el-card__body {
    padding: 10px;
  }
}
</style>
