<template>
  <el-dialog
    width="70%"
    title="查看命中规则"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
    class="rule-match-view"
  >
    <div class="tips">
      <span>所属制度版本号 ：</span>
      <strong>审202401010001</strong>
    </div>
    <OpTable
      :data="ruleData"
      :loading="loading"
      :bottomOffset="150"
      :headerCellClassName="headerClass"
      class="table"
    >
      <OpColumn
        v-for="column in columnsList"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
        :ctrlType="column.ctrlType"
        :mutiple="column.mutiple"
      ></OpColumn>
    </OpTable>
    <!-- <div style="text-align: center;">
      <el-button type="primary" @click="handleSubmit" size="mini"
        >确定</el-button
      >
      <el-button @click="handleClose" size="mini">取消</el-button>
    </div> -->
  </el-dialog>
</template>
<script>
import { useRuleHeader } from "../../composables/useRuleHeader";
import audit from "@/api/audit";
export default {
  props: {
    ruleParams: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      dialogVisible: true,
      loading: true,
      id: "",
      ruleDefinationTable: [],
      columnsList: [],
      definition: [],
      ruleData: []
    };
  },
  computed: {
    currentDef() {
      const _item = this.definition.filter(
        x => x.name === this.ruleParams.ruleName
      );
      if (_item.length > 0) {
        return _item[0].def;
      } else {
        return null;
      }
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      this.$emit("returnValue", this.form);
      this.handleClose();
    },
    // 修改条件字段的表头样式
    headerClass(val) {
      const { columnIndex } = val;
      if (this.currentDef) {
        if (columnIndex < this.currentDef.condition_fields.length + 1)
          return "condition-header";
      }
    },
    async getDetails() {
      let query = {
        pageBean: {
          page: 1,
          pageSize: 50
        },
        ruleNo: this.ruleParams.ruleNo,
        ruleName: this.ruleParams.ruleName,
        auditInstConfigId: this.ruleParams.auditInstConfigId
      };
      const res = await useRuleHeader({
        id: this.ruleParams.auditInstConfigId
      });
      this.ruleDefinationTable = res.ruleDefinationTable.value;
      this.definition = res.definition;
      this.id = res.id;
      this.ruleDefinationTable.forEach(item => {
        if (item.name == this.ruleParams.ruleName) {
          this.columnsList = [
            ...item.config,
            { name: "审计备注", key: "auditDesc", width: "180" }
          ];
        }
      });
    },
    async getList() {
      let query = {
        pageBean: {
          page: 1,
          pageSize: 50
        },
        ruleNo: this.ruleParams.ruleNo,
        ruleName: this.ruleParams.ruleName,
        auditInstConfigId: this.id
      };
      const res = await audit.getAuditInstRuleList(query);
      this.ruleData = (res.records || res.rows)
        .map(item => {
          const newItem = JSON.parse(item.content);
          newItem.rule.id = item.id;
          newItem.rule.ruleNo = item.ruleNo;
          newItem.rule.auditDesc = item.auditDesc;
          return newItem;
        })
        .filter(item => item.name == this.ruleParams.ruleName)
        .map(item => item.rule);
    }
  },
  async created() {
    this.loading = true;
    await this.getDetails();
    await this.getList();
    this.loading = false;
  }
};
</script>

<style lang="postcss">
.rule-match-view {
  .table {
    margin: 20px 0;
  }
  .condition-header {
    background-color: #fdf6ed !important;
  }
}
</style>
