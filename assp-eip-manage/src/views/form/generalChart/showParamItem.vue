<template>
  <el-collapse-item>
    <template slot="title">
      <span style="font-size: 16px; font-weight: 600">{{
        displaySetting.title || `显示表头${index + 1}`
      }}</span
      >&nbsp;&nbsp;&nbsp;
      <el-button
        icon="el-icon-setting"
        type="text"
        @click.stop="setDisplayMsg(displaySetting, index)"
        >设置表头</el-button
      >
    </template>
    <el-row :gutter="20" style="width: 100%">
      <el-col :span="1">
        <el-button
          type="primary"
          circle
          icon="icon-hide"
          title="将所选字段添加为查询条件"
          style="
            -webkit-transform: rotate(270deg);
            transform: rotate(270deg);
            margin-top: 50px;
          "
          @click="allFillToDisplay()"
        />
      </el-col>
      <el-col :span="23">
        <el-button
          icon="el-icon-plus"
          size="small"
          type="primary"
          style="margin-bottom: 10px"
          @click="addSearchAttr"
          >添加显示字段</el-button
        >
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
          <el-table-column prop="fieldName" label="字段名称" width="150">
            <template scope="scope">
              <el-input
                v-if="scope.row.isOther"
                v-model="scope.row.fieldName"
                placeholder="请输入字段名称"
              ></el-input>
              <span v-else>{{ scope.row.fieldName }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="fieldDesc" label="字段描述" width="150">
            <template scope="scope">
              <el-input
                v-model="scope.row.fieldDesc"
                placeholder="请输入字段描述"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="width" label="列宽(PX)" width="150">
            <template scope="scope">
              <el-input
                v-model="scope.row.width"
                placeholder="请输入列宽"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column
            prop="right"
            :render-header="rightRenderHeader"
            label="显示权限"
            width="220"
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
          <el-table-column prop="isSort" label="是否排序" width="70">
            <template scope="scope">
              <el-switch
                v-model="scope.row.isSort"
                :active-value="1"
                :inactive-value="0"
              />
            </template>
          </el-table-column>
          <el-table-column prop="isScreen" label="是否筛选" width="70">
            <template scope="scope">
              <el-switch
                v-model="scope.row.isScreen"
                :active-value="1"
                :inactive-value="0"
              />
            </template>
          </el-table-column>
          <el-table-column prop="isFixed" label="是否固定" width="80">
            <template scope="scope">
              <ht-select v-model="scope.row.isFixed" :options="fixedOptions" />
            </template>
          </el-table-column>
          <el-table-column label="管理">
            <template slot-scope="scope">
              <el-button
                @click="addCtrlField(scope.$index, scope.row)"
                type="primary"
                size="small"
                icon="el-icon-edit"
                plain
                >显示格式化</el-button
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
      </el-col>
    </el-row>
    <!-- 选择对话框  -->
    <eip-auth-dialog
      ref="eipAuthDialog"
      name="eipAuthDialog"
      @onConfirm="authDialogOnConfirm"
      append-to-body
    />
    <show-format-dialog ref="showFormatDialog" :updateData="updateFormat" />
  </el-collapse-item>
</template>

<script>
const eipAuthDialog = () => import("@/components/dialog/EipAuthDialog.vue");
import showFormatDialog from "./showDialog/showFormatDialog.vue";
import rightMixins from "./mixins/rightMixins";
import sortMixins from "./mixins/sortMixins";

export default {
  mixins: [rightMixins, sortMixins],
  components: {
    eipAuthDialog,
    showFormatDialog
  },
  props: [
    "oriPermissionList",
    "permissionList",
    "getCondition",
    "displaySetting",
    "index",
    "setDisplayMsg",
    "getLeftSelection"
  ],
  data() {
    return {
      settingList: [],
      tabHeight: `${document.documentElement.clientHeight}` - 245,
      currentAuthRow: null,
      fixedOptions: [
        {
          key: 0,
          value: "否"
        },
        {
          key: 1,
          value: "左"
        },
        {
          key: 2,
          value: "右"
        }
      ],
      editIndex: -1
    };
  },
  mounted() {
    this.settingList = this.displaySetting.fields;
  },
  methods: {
    addSearchAttr() {
      this.settingList.push({
        fieldName: "",
        fieldDesc: "",
        right: JSON.stringify([{ type: "everyone" }]),
        isOther: true
      });
    },
    addCtrlField(index, row) {
      this.editIndex = index;
      let searchParamFields = this.getCondition();
      this.$refs.showFormatDialog.openDialog(searchParamFields, row);
    },
    updateFormat(data) {
      this.settingList[this.editIndex].setting = data;
      this.editIndex = -1;
    }
  }
};
</script>
<style scoped></style>
