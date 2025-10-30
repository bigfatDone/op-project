<template>
  <div>
    <DjQuueryPublic
      hasDeleBtn
      :searchParams="searchParams"
      :searchPlaceholder="searchPlaceholder"
      ref="flowList"
    >
      <template v-slot="{ row }">
        <el-button
          size="mini"
          v-if="
            row.bpm_pro_inst_is_dele_ == 1 &&
              hasPermission('instanceManagerEnd')
          "
          @click="handleCommand({ row: row, command: 'restore' })"
        >
          恢复
        </el-button>
        <el-button
          size="mini"
          v-if="
            row.bpm_pro_inst_is_dele_ != 1 &&
              row.bpm_pro_inst_is_forbidden_ == 1 &&
              hasPermission('instanceManagerPending')
          "
          @click="handleCommand({ row: row, command: 'isForbidden' })"
        >
          取消挂起
        </el-button>
        <el-button
          size="mini"
          v-if="
            row.bpm_pro_inst_is_dele_ != 1 &&
              row.bpm_pro_inst_is_forbidden_ == 0 &&
              ![
                'cancel',
                'adminmanualend',
                'manualend',
                'draft',
                'end'
              ].includes(row.bpm_pro_inst_status_) &&
              hasPermission('instanceManagerPending')
          "
          @click="handleCommand({ row: row, command: 'isForbidden' })"
        >
          挂起
        </el-button>
        <el-button
          type="danger"
          size="mini"
          v-if="
            row.bpm_pro_inst_is_dele_ == 0 &&
              ![
                'cancel',
                'adminmanualend',
                'manualend',
                'draft',
                'end'
              ].includes(row.bpm_pro_inst_status_) &&
              hasPermission('instanceManagerEnd')
          "
          @click="handleCommand({ row: row, command: 'doEnd' })"
        >
          终止
        </el-button>
      </template>
    </DjQuueryPublic>
    <InstanceEndDialog ref="instanceEnd" @onRefresh="refreshList" />
  </div>
</template>
<script>
import DjQuueryPublic from "./DjQueryPublic";
import Permission from "@/mixins/permission.js";
import flow from "@/api/flow.js";
import InstanceEndDialog from "@/components/assp/flowDataManage/instanceEndDialog.vue";
export default {
  mixins: [Permission],
  components: {
    DjQuueryPublic,
    InstanceEndDialog
  },
  data() {
    return {
      searchPlaceholder: "请输入流程标题/流程名称/流程编号",
      searchParams: [
        {
          property: "bpm_pro_inst.SUBJECT_",
          operation: "LIKE"
        },
        {
          property: "bpm_pro_inst.PROC_DEF_NAME_",
          operation: "LIKE"
        },
        {
          property: "bpm_pro_inst.ID_",
          operation: "EQUAL"
        }
      ]
    };
  },
  methods: {
    handleCommand(params) {
      const row = params.row;
      switch (params.command) {
        case "detail": //查看
          this.openDetail(row);
          break;
        case "restore": //恢复
          this.restore(row);
          break;
        case "isForbidden": //挂起/取消挂起
          this.forbiddenOrUnForbiddenInst(row);
          break;
        case "doEnd":
          this.$refs.instanceEnd.openPage({
            subject: row.bpm_pro_inst_subject_,
            instId: row.bpm_pro_inst_id_,
            taskId: row.bpm_task_id_
          });
          break;
        default:
          break;
      }
    },
    openDetail(row) {
      this.$router.push("/inst/" + row.bpm_pro_inst_id_ + "/formModify");
    },
    forbiddenOrUnForbiddenInst(row) {
      let this_ = this;
      flow
        .forbiddenOrUnForbiddenInst({
          isForbidden: row.bpm_pro_inst_is_forbidden_,
          id: row.bpm_pro_inst_id_
        })
        .then(data => {
          if (data.state) {
            this_.$message.success(data.message);
            this_.refreshList();
          } else {
            this_.$message.fail(data.message);
          }
        });
    },
    restore(row) {
      let this_ = this;
      flow
        .restoreInst({
          id: row.bpm_pro_inst_id_
        })
        .then(function(data) {
          if (data.state) {
            this_.$message.success(data.message);
            this_.refreshList();
          } else {
            this_.$message.fail(data.message);
          }
        });
    },
    refreshList() {
      this.$refs.flowList.search();
    }
  }
};
</script>
