<template>
  <div class="EipShowroomSelector">
    <el-menu
      :default-active="menuIndex"
      mode="horizontal"
      @select="changeMenu"
      active-text-color="var(--primary-color)"
    >
      <el-menu-item index="1" :disabled="nodePermission.tabExternal"
        >外部员工</el-menu-item
      >
      <el-menu-item index="2" :disabled="nodePermission.tabInternal"
        >内部员工</el-menu-item
      >
    </el-menu>
    <div v-if="isGetFormValue">
      <ExternalPersonal
        v-show="menuIndex === '1'"
        ref="ExternalPersonal"
        :showroomNodeId="showroomNodeId"
        :processKey="processKey"
        :businessType="businessType"
        @ouputExterData="ouputExterData"
      />
      <InternalPersonal
        v-show="menuIndex === '2'"
        ref="InternalPersonal"
        :showroomNodeId="showroomNodeId"
        :processKey="processKey"
        :businessType="businessType"
        @ouputInterData="ouputInterData"
      />
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import utils from "@/hotent-ui-util.js";
import ExternalPersonal from "@/components/eipControl/showroom/ExternalPersonal.vue";
import InternalPersonal from "@/components/eipControl/showroom/InternalPersonal.vue";
import { mapState } from "vuex";
export default {
  name: "eip-showroom-selector",
  components: {
    ExternalPersonal,
    InternalPersonal
  },
  props: {
    validate: [String, Object],
    value: [String, Array, Object],
    name: String,
    permission: String,
    config: [String, Object]
  },
  data() {
    return {
      menuIndex: "1",
      nodePermission: {
        tabExternal: true, // 标签栏外部
        tabInternal: true // 标签栏内部
      },
      showroomNodeId: null,
      isGetFormValue: false,
      processKey: "",
      processTableKey: "",
      businessType: null,
      businessTypeMap: {
        ztcgsqlc: 1,
        zttgsqlc: 2
      },
      externalTableKey: null,
      externalTableKeyMap: {
        ztcgsqlc: "sub_ztcgry",
        zttgsqlc: "sub_zttgsyry"
      },
      internalTableKey: null,
      internalTableKeyMap: {
        ztcgsqlc: "sub_ztcgnbry",
        zttgsqlc: "sub_zttgnbry"
      }
    };
  },
  computed: {
    ...mapState({
      nodeStatus: state => state.storeProcess.nodeStatus
    })
  },
  mounted() {
    const formValue = utils.getOnlineFormInstance(this);
    this.showroomNodeId = formValue.nodeId;
    this.processKey = formValue.data.ztshjdxz.ztlckey;
    this.processTableKey = formValue.data.ztshjdxz.ztlcbkey;
    if (
      this.$route.path.includes("agentStart") ||
      this.nodeStatus === "draft"
    ) {
      this.nodePermission.tabExternal = false;
    } else if (this.showroomNodeId === "UserTask2") {
      this.menuIndex = "2";
      this.nodePermission.tabExternal = false;
      this.nodePermission.tabInternal = false;
    } else {
      this.nodePermission.tabExternal = false;
      this.nodePermission.tabInternal = false;
    }
    if (this.processKey) this.getFormValueAfter(formValue);
  },
  updated() {
    if (this.$route.path.includes("agentStart")) {
      const formValue = utils.getOnlineFormInstance(this);
      this.processKey = formValue.data.ztshjdxz.ztlckey;
      this.processTableKey = formValue.data.ztshjdxz.ztlcbkey;
      if (this.processKey) this.getFormValueAfter(formValue);
    }
  },
  methods: {
    getFormValueAfter(formValue) {
      this.isGetFormValue = true;
      this.businessType = this.businessTypeMap[this.processKey];
      this.externalTableKey = this.externalTableKeyMap[this.processKey];
      this.internalTableKey = this.internalTableKeyMap[this.processKey];
      this.$nextTick(() => {
        this.setInitData(formValue.data);
      });
    },
    setInitData(data) {
      if (data[this.processTableKey][this.externalTableKey]) {
        this.$refs.ExternalPersonal.setTableData(
          data[this.processTableKey][this.externalTableKey]
        );
      }
      if (data[this.processTableKey][this.internalTableKey]) {
        this.$refs.InternalPersonal.setTableData(
          data[this.processTableKey][this.internalTableKey]
        );
      }
    },
    ouputExterData(val) {
      if (this.processKey === "ztcgsqlc") {
        utils.setValueByConfigKey(
          this,
          { sub_ztcgry: `data.${this.processTableKey}.sub_ztcgry` },
          "sub_ztcgry",
          val
        );
      } else {
        utils.setValueByConfigKey(
          this,
          { sub_zttgsyry: `data.${this.processTableKey}.sub_zttgsyry` },
          "sub_zttgsyry",
          val
        );
      }
    },
    ouputInterData(val) {
      if (this.processKey === "ztcgsqlc") {
        utils.setValueByConfigKey(
          this,
          { sub_ztcgnbry: `data.${this.processTableKey}.sub_ztcgnbry` },
          "sub_ztcgnbry",
          val
        );
      } else {
        utils.setValueByConfigKey(
          this,
          { sub_zttgnbry: `data.${this.processTableKey}.sub_zttgnbry` },
          "sub_zttgnbry",
          val
        );
      }
    },
    changeMenu(key) {
      this.menuIndex = key;
    }
  }
};
</script>

<style scoped>
.showrommBtn {
  padding: 10px 0;
}
.el-form-item {
  margin-bottom: 2em;
}
.tablePagination {
  text-align: right;
}
.selectBtn {
  background-color: var(--primary-color) !important;
  color: #fff !important;
  border: 1px solid var(--primary-color) !important;
  border-radius: unset;
}
</style>
