<template>
  <el-dialog
    title="签署流程进度"
    :visible.sync="signProcessDialog"
    width="1000px"
    top="8vh"
    custom-class="signProcessDialog"
  >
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
        >{{ formatDuring(signProcessObj.signTimeCost) }}
      </el-form-item>
      <el-form-item label="签署进度：">
        <el-timeline>
          <el-timeline-item color="green" v-if="signProcessObj.initiator">
            <el-card>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-card>
                    <div style="display: flex; align-items: center">
                      <div
                        class="el-icon-circle-plus"
                        :style="
                          `font-size: 50px;color: green;padding-right: 20px`
                        "
                      ></div>
                      <div>
                        <div>
                          <span
                            >{{ signProcessObj.initiator.initiatorName }} </span
                          ><el-tag>发起</el-tag>
                        </div>
                        <div>
                          {{ signProcessObj.initiator.initiateTime }}
                        </div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
              </el-row>
            </el-card>
          </el-timeline-item>
          <el-timeline-item
            v-for="item in signProcessObj.signerMap"
            :color="getSignStatus(item)"
          >
            <el-card>
              <el-row :gutter="20">
                <el-col :span="12" v-for="(signer, index) in item" :key="index">
                  <el-card>
                    <div style="display: flex; align-items: center">
                      <div
                        :class="
                          signer.signStatus === '2'
                            ? 'el-icon-success'
                            : 'el-icon-remove'
                        "
                        :style="
                          `font-size: 50px;color: ${
                            signer.signStatus === '2' ? 'green' : '#ddd'
                          };padding-right: 20px`
                        "
                      ></div>
                      <div>
                        <div>
                          <span
                            >{{
                              signer.authorizationOrganizeName ||
                                signer.accountName
                            }} </span
                          ><el-tag>{{
                            signer.signStatus === "2" ? "已签" : "未签"
                          }}</el-tag>
                        </div>
                        <div>{{ signer.signTime }}</div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
              </el-row>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </el-form-item>
      <el-form-item label="状态"
        ><el-tag>{{ getFlowStatusLabel(signProcessObj) }}</el-tag>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="signProcessDialog = false">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { defineComponent, getCurrentInstance, ref } from "vue-demi";
import projectMixins from "../mixins/index";

export default defineComponent({
  name: "signProcess",
  mixins: [projectMixins],
  setup(props) {
    const vm = getCurrentInstance();
    const signProcessDialog = ref(false);
    const signProcessObj = ref({});
    const flowStatusDicList = [
      { label: "草稿", value: 0 },
      { label: "签署中", value: 1 },
      { label: "签署完成", value: 2 },
      { label: "撤销", value: 3 },
      { label: "终止", value: 4 },
      { label: "过期", value: 5 },
      { label: "删除", value: 6 },
      { label: "拒签", value: 7 },
      { label: "已作废", value: 8 },
      { label: "已归档", value: 9 },
      { label: "预盖章", value: 10 }
    ];
    const forzenStatusDicList = [
      { label: "正常", value: 0 },
      { label: "已冻结", value: 1 },
      { label: "已冻结", value: 2 }
    ];
    const showDialog = data => {
      signProcessDialog.value = true;
      signProcessObj.value = data;
    };
    const getFlowStatusLabel = row => {
      const flowStatus = Number(row.flowStatus);
      const forzenStatus = Number(row.forzenStatus);
      // 1、flowStatus === 8的时候取flowStatus （原流程作废）
      // 2、flowStatus !== 8 且 frozenStatus !== 0 的时候取frozenStatus （原流程冻结）
      // 3、flowStatus !== 8 且 frozenStatus === 0 的时候取flowStatus （正常流程）
      if (flowStatus === 8 || forzenStatus === 0) {
        return vm.proxy.getListName(
          flowStatusDicList,
          flowStatus,
          "value",
          "label"
        );
      } else {
        return vm.proxy.getListName(
          forzenStatusDicList,
          forzenStatus,
          "value",
          "label"
        );
      }
    };
    const formatDuring = mss => {
      let days = Math.floor(mss / (1000 * 60 * 60 * 24));
      let hours = Math.floor((mss % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      let minutes = Math.floor((mss % (1000 * 60 * 60)) / (1000 * 60));
      let seconds = Math.round((mss % (1000 * 60)) / 1000);
      return days + "天" + hours + "小时" + minutes + "分" + seconds + "秒";
    };
    const getSignStatus = data => {
      let signStatus = "";
      const signStatusedList = data.filter(x => x.signStatus === "2");
      if (signStatusedList.length) {
        signStatus = "green";
      }
      return signStatus;
    };
    return {
      signProcessDialog,
      signProcessObj,
      showDialog,
      getFlowStatusLabel,
      formatDuring,
      getSignStatus
    };
  }
});
</script>

<style lang="scss" scoped>
::v-deep .signProcessDialog .el-dialog__body {
  max-height: 70vh;
  overflow-x: hidden;
  overflow-y: scroll;
}
</style>
