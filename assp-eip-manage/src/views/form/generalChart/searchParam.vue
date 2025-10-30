<template>
  <div>
    <el-row :gutter="20" style="width: 100%">
      <el-col :span="6"><div style="height: 10px" /></el-col>
      <el-col :span="18"
        ><el-button
          icon="el-icon-plus"
          size="small"
          type="primary"
          style="margin-bottom: 10px"
          @click="addSearchAttr"
          >添加查询条件</el-button
        >
      </el-col>
    </el-row>
    <el-row :gutter="20" style="width: 100%">
      <el-col :span="5">
        <left-select-table
          ref="settingTable"
          :tabHeight="tabHeight"
          :selectDisplayField="selectDisplayField"
          :fillToDisplay="fillToDisplay"
        />
      </el-col>
      <el-col :span="1">
        <el-button
          type="primary"
          circle
          icon="icon-hide"
          title="将所选字段添加为查询条件"
          style="-webkit-transform: rotate(270deg); transform: rotate(270deg)"
          @click="allFillToDisplay()"
        />
      </el-col>
      <el-col :span="18">
        <el-table
          ref="displayTable"
          border
          :max-height="tabHeight"
          :data="settingList"
          tooltip-effect="dark"
          style="width: 100%"
        >
          <el-table-column
            label="序号"
            type="index"
            width="50"
          ></el-table-column>
          <el-table-column prop="fieldName" label="绑定字段" width="115">
            <template scope="scope">
              <el-input
                v-if="scope.row.isOther"
                v-model="scope.row.fieldName"
                placeholder="请输入显示名"
              ></el-input>
              <span v-else>{{ scope.row.fieldName }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="fieldDesc" label="显示名" width="135">
            <template scope="scope">
              <el-input
                v-model="scope.row.fieldDesc"
                placeholder="请输入显示名"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column
            prop="right"
            :render-header="rightRenderHeader"
            label="显示权限"
            width="210"
          >
            <template scope="scope">
              <span>{{ rightToDesc(scope.row.right) }}</span>
              <span style="float: right">
                <el-button
                  size="small"
                  @click="setFieldRightDialog(scope.row, scope.index)"
                  icon="el-icon-edit"
                ></el-button>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="ct" label="控件类型" width="180">
            <template scope="scope">
              <div style="width: 110px; float: left">
                <ht-select
                  v-model="scope.row.ct"
                  :options="controlTypes"
                  :validate="{ required: true }"
                />
              </div>
              <span
                style="float: right"
                v-if="
                  scope.row.ct && !['bindAttr', 'fix'].includes(scope.row.ct)
                "
              >
                <el-button
                  size="small"
                  @click="setControlTypeDialog(scope.row, scope.$index)"
                  icon="el-icon-edit"
                ></el-button>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="default" label="默认值/提示信息" width="135">
            <template scope="scope">
              <el-input
                v-model="scope.row.default"
                :placeholder="
                  scope.row.ct == 'onetext' ? '请输入提示信息' : '请输入默认值'
                "
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="op" label="条件" width="120" v-if="!isPostGet">
            <template scope="scope">
              <ht-select
                v-model="scope.row.op"
                :options="opOptions"
                :validate="{ required: true }"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="searchGroup"
            label="查询分组"
            width="135"
            v-if="!isPostGet"
          >
            <template scope="scope">
              <el-input
                v-model="scope.row.searchGroup"
                placeholder="请输入查询分组"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column
            prop="sRela"
            label="查询关系"
            width="120"
            v-if="!isPostGet"
          >
            <template scope="scope">
              <ht-select
                v-model="scope.row.sRela"
                :options="searchRela"
                :validate="{ required: true }"
              />
            </template>
          </el-table-column>
          <el-table-column label="管理">
            <template slot-scope="scope">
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
      </el-col>
    </el-row>
    <!-- 选择对话框  -->
    <eip-auth-dialog
      ref="eipAuthDialog"
      name="eipAuthDialog"
      @onConfirm="authDialogOnConfirm"
      append-to-body
    />
    <search-date-dialog ref="searchDateDialog" :updateData="updateDiaData" />
    <custom-script
      ref="customScript"
      id="scriptTextarea"
      :updateData="updateDiaData"
      isDialog
    />
    <search-sele-dialog ref="searchSeleDialog" :updateData="updateDiaData" />
    <search-page-dialog ref="searchPageDialog" :updateData="updateDiaData" />
    <search-one-text-dialog
      ref="searchOneTextDialog"
      :updateData="updateDiaData"
    />
  </div>
</template>

<script>
const eipAuthDialog = () => import("@/components/dialog/EipAuthDialog.vue");
import SearchDateDialog from "./searchDialog/searchDateDialog.vue";
import SearchSeleDialog from "./searchDialog/searchSeleDialog.vue";
import SearchPageDialog from "./searchDialog/searchPageDialog.vue";
import LeftSelectTable from "./mixins/leftSelectTable.vue";
import searchOneTextDialog from "./searchDialog/searchOneTextDialog.vue";
const CustomScript = () => import("@/components/common/CustomScript");
import rightMixins from "./mixins/rightMixins";
import sortMixins from "./mixins/sortMixins";

export default {
  mixins: [rightMixins, sortMixins],
  components: {
    LeftSelectTable,
    eipAuthDialog,
    SearchDateDialog,
    SearchSeleDialog,
    SearchPageDialog,
    searchOneTextDialog,
    CustomScript
  },
  name: "display-setting",
  props: [
    "oriPermissionList",
    "permissionList",
    "isPostGet",
    "settingList",
    "selectDisplayField"
  ],
  data() {
    return {
      controlTypes: [
        { key: "onetext", value: "单行文本框" },
        { key: "date", value: "日期控件" },
        { key: "select", value: "下拉选项" },
        { key: "customDialog", value: "自定义对话框" },
        { key: "customScript", value: "自定义脚本(不显示)" },
        { key: "fix", value: "固定值(不显示)" },
        { key: "bindAttr", value: "绑定字段(不显示)" }
      ],
      searchRela: [
        { key: "AND", value: "AND" },
        { key: "OR", value: "OR" }
      ],
      opOptions: [
        { key: "EQUAL", value: "=" },
        { key: "NOT_EQUAL", value: "!=" },
        { key: "GREAT", value: ">" },
        { key: "LESS", value: "<" },
        { key: "GREAT_EQUAL", value: ">=" },
        { key: "LESS_EQUAL", value: "<=" },
        { key: "LIKE", value: "like" },
        { key: "RIGHT_LIKE", value: "left_like" },
        { key: "LEFT_LIKE", value: "right_like" },
        { key: "IN", value: "in" },
        { key: "BETWEEN", value: "日期范围" }
      ],
      tabHeight: `${document.documentElement.clientHeight}` - 245,
      currentAuthRow: null,
      editIndex: -1
    };
  },
  methods: {
    getLeftSelection() {
      return this.$refs.settingTable.getLeftSelection();
    },
    addSearchAttr() {
      this.settingList.push({
        fieldName: "",
        fieldDesc: "",
        right: JSON.stringify([{ type: "everyone" }]),
        isOther: true
      });
    },
    setControlTypeDialog(row, index) {
      this.editIndex = index;
      if (row.ct == "date") {
        this.$refs.searchDateDialog.openDialog(this.settingList, row);
      } else if (row.ct == "customScript") {
        this.$refs.customScript.openDialog(row.setting);
      } else if (row.ct == "customDialog") {
        this.$refs.searchPageDialog.openDialog(this.settingList, row);
      } else if (row.ct == "select") {
        this.$refs.searchSeleDialog.openDialog(this.settingList, row);
      } else if (row.ct == "onetext") {
        this.$refs.searchOneTextDialog.openDialog(this.settingList, row);
      }
    },
    updateDiaData(data) {
      this.settingList[this.editIndex].setting = data;
      this.editIndex = -1;
    }
  }
};
</script>
<style scoped></style>
