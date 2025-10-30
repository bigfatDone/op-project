<template>
  <div>
    <DjQuueryPublic
      :searchParams="searchParams"
      :searchPlaceholder="searchPlaceholder"
      :defaultQuery="defaultQuery"
      :searchUrl="searchUrl"
      ref="taskList"
    >
      <template v-slot="{ row }">
        <el-button
          v-if="hasPermission('djTaskManageHandle')"
          type="success"
          @click="handleTask(row)"
          size="small"
          plain
          >处理
        </el-button>
        <el-tooltip placement="top" v-if="hasPermission('djTaskManageTasker')">
          <div slot="content">
            <el-button
              type="text"
              size="small"
              @click="modifyExcutor(row.bpm_task_id_, 'inside')"
              >集团人员</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="modifyExcutor(row.bpm_task_id_, 'market')"
              >商场人员</el-button
            >
          </div>
          <el-button type="primary" size="small">更改执行人</el-button>
        </el-tooltip>
      </template>
    </DjQuueryPublic>
    <ModifyTaskOwnerDialog ref="taskOwnerDialog" :refresh="refreshPage" />
  </div>
</template>
<script>
import DjQuueryPublic from "./DjQueryPublic";
import ModifyTaskOwnerDialog from "./components/modifyTaskOwnerDialog.vue";
import Permission from "@/mixins/permission.js";
export default {
  mixins: [Permission],
  components: {
    DjQuueryPublic,
    ModifyTaskOwnerDialog
  },
  data() {
    return {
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
        },
        {
          property: "bpm_task.ID_",
          operation: "EQUAL"
        }
      ],
      defaultQuery: [
        {
          property: "bpm_pro_inst.STATUS_",
          value: ["running", "back", "backToStart", "revoke", "revokeToStart"],
          group: "main",
          operation: "IN",
          relation: "AND"
        },
        {
          property: "bpm_pro_inst.is_dele_",
          value: 0,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        }
      ],
      searchUrl: "${portal}/assp/djApplyBase/v1/djTaskQuery",
      searchPlaceholder: "请输入流程名称/流程编号/流程实例编号/任务编号"
    };
  },
  methods: {
    handleTask(row) {
      this.$router.push("/task/" + row.bpm_task_id_ + "/0");
    },
    modifyExcutor(id, type) {
      this.$refs.taskOwnerDialog.openPage(id, type);
    },
    refreshPage() {
      this.$refs.taskList.search();
    }
  }
};
</script>
