<template>
  <el-container>
    <el-form ref="form" label-width="80px" style="width: 100%">
      <el-button
        icon="el-icon-plus"
        size="small"
        type="primary"
        style="margin-bottom: 10px"
        @click="addManageBtns"
        >添加功能按钮</el-button
      >
      <el-table
        ref="manageSettingTable"
        border
        class="dt-manage__table"
        :max-height="tabHeight"
        :data="settingList"
        tooltip-effect="dark"
      >
        <el-table-column prop="name" label="类型" width="220">
          <template scope="scope">
            <ht-select
              @change="handleManageChange(scope.row)"
              v-model="scope.row.name"
              :options="btnoptions"
              :validate="{ required: true }"
            />
          </template>
        </el-table-column>
        <el-table-column prop="desc" label="名称" width="220">
          <template scope="scope">
            <el-input
              v-model="scope.row.desc"
              placeholder="请输入按钮名称"
              :validate="{ required: true }"
            ></el-input>
          </template>
        </el-table-column>
        <el-table-column prop="btnType" label="按钮类型(elementUI)" width="160">
          <template scope="scope">
            <ht-select v-model="scope.row.btnType" :options="btnTypeOptions" />
          </template>
        </el-table-column>
        <el-table-column prop="btnIcon" label="按钮图标(elementUI)" width="160">
          <template scope="scope">
            <el-input
              v-model="scope.row.btnIcon"
              placeholder="请输入按钮图标"
            ></el-input>
          </template>
        </el-table-column>
        <el-table-column
          prop="right"
          label="权限"
          :render-header="rightRenderHeader"
          width="300"
        >
          <template scope="scope">
            <span>{{ rightToDesc(scope.row.right) }}</span>
            <span style="float: right">
              <el-button
                size="small"
                @click="setFieldRightDialog(scope.row)"
                icon="el-icon-edit"
              ></el-button>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="管理">
          <template slot-scope="scope">
            <el-button
              @click="addCtrlField(scope.$index, scope.row)"
              type="primary"
              size="small"
              icon="el-icon-edit"
              v-if="scope.row.name == 'custom'"
              plain
              >编辑脚本</el-button
            >
            <el-button
              @click="sort(scope.$index, 'down')"
              size="small"
              icon="el-icon-arrow-down"
              plain
            ></el-button>
            <el-button
              @click="sort(scope.$index, 'up')"
              size="small"
              icon="el-icon-arrow-up"
              plain
            ></el-button>
            <el-button
              @click="remove(scope.$index)"
              type="danger"
              size="small"
              icon="el-icon-delete"
              plain
            ></el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <!-- 选择对话框  -->
    <eip-auth-dialog
      ref="eipAuthDialog"
      name="eipAuthDialog"
      @onConfirm="authDialogOnConfirm"
      append-to-body
    />
    <custom-script
      ref="customScript"
      id="scriptTextarea"
      :updateData="updateData"
      isDialog
    />
  </el-container>
</template>
<script>
const eipAuthDialog = () => import("@/components/dialog/EipAuthDialog.vue");
const CustomScript = () => import("@/components/common/CustomScript");
import rightMixins from "./mixins/rightMixins";
import sortMixins from "./mixins/sortMixins";

export default {
  mixins: [rightMixins, sortMixins],
  components: {
    eipAuthDialog,
    CustomScript
  },
  name: "manage-setting",
  props: ["oriPermissionList", "settingList", "permissionList"],
  data() {
    return {
      btnoptions: [
        { key: "custom", value: "自定义按钮" },
        { key: "add", value: "新增" },
        { key: "edit", value: "编辑" },
        { key: "del", value: "删除" },
        { key: "detail", value: "明细" },
        { key: "sub", value: "子表数据" },
        { key: "export", value: "导出" },
        { key: "startFlow", value: "启动流程" }
      ],
      btnTypeOptions: [
        { key: "text", value: "文本按钮" },
        { key: "primary", value: "主要按钮" },
        { key: "success", value: "成功按钮" },
        { key: "info", value: "信息按钮" },
        { key: "warning", value: "警告按钮" },
        { key: "danger", value: "危险按钮" }
      ],
      tabHeight: `${document.documentElement.clientHeight}` - 280,
      currentAuthRow: null,
      editIndex: -1
    };
  },
  methods: {
    //添加管理按钮
    addManageBtns() {
      let mf = {
        desc: "",
        name: "custom",
        btnType: "",
        btnIcon: "",
        scriptText: ""
      };
      if (!this.noRights) {
        mf.right = JSON.stringify([{ type: "everyone" }]);
      }
      this.settingList.push(mf);
    },
    //处理按钮切换
    handleManageChange(row) {
      this.btnoptions.forEach(btn => {
        if (btn.key == row.name) {
          row.desc = btn.value;
          return;
        }
      });
    },
    addCtrlField(index, data) {
      this.editIndex = index;
      this.$refs.customScript.openDialog(data.scriptText);
    },
    updateData(value) {
      this.settingList[this.editIndex].scriptText = value;
    }
  }
};
</script>
<style lang="scss" scoped>
.dt-manage__table >>> .cell {
  text-align: center;
}

.dt-manage__table >>> .cell > span {
  line-height: 32px;
}
</style>
