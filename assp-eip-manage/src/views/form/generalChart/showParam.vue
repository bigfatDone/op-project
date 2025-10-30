<template>
  <div>
    <el-row :gutter="20" style="width: 100%">
      <el-col :span="7">
        <left-select-table
          ref="settingTable"
          :tabHeight="tabHeight"
          :selectDisplayField="selectDisplayField"
          :fillToDisplay="fillToDisplay"
        />
      </el-col>
      <el-col :span="17">
        <el-button
          icon="el-icon-plus"
          size="small"
          type="primary"
          style="margin-bottom: 10px"
          @click="addSearchList"
          >添加显示表头</el-button
        >
        <el-collapse accordion>
          <show-param-item
            v-for="(item, index) in settingList"
            :key="index"
            :index="index"
            :oriPermissionList="oriPermissionList"
            :displaySetting="item"
            :getCondition="getCondition"
            :setDisplayMsg="setDisplayMsg"
            :getLeftSelection="getLeftSelection"
          ></show-param-item>
        </el-collapse>
      </el-col>
    </el-row>
    <new-show-param-dialog ref="newShowParam"></new-show-param-dialog>
  </div>
</template>

<script>
import LeftSelectTable from "./mixins/leftSelectTable.vue";
import NewShowParamDialog from "./showDialog/newShowParamDialog.vue";
import showParamItem from "./showParamItem.vue";

export default {
  components: {
    LeftSelectTable,
    showParamItem,
    NewShowParamDialog
  },
  name: "display-setting",
  props: [
    "oriPermissionList",
    "getCondition",
    "selectDisplayField",
    "settingList"
  ],
  data() {
    return {
      tabHeight: `${document.documentElement.clientHeight}` - 245
    };
  },
  mounted() {
    this.settingList =
      this.settingList && this.settingList.length && !this.settingList[0].fields
        ? [
            {
              title: "",
              showCondition: "",
              script: "",
              fields: this.settingList
            }
          ]
        : this.settingList;
  },
  methods: {
    //保存显示列数据
    saveField() {
      return this.settingList;
    },
    //双击字段列表中的字段时将该字段加入到显示字段
    fillToDisplay(row, event, column) {
      // let isIn = this.isInDisplayFields(row.name);
      // if (!isIn) {
      //   let data = { ...row };
      //   data.right = JSON.stringify([{ type: "everyone" }]);
      //   this.settingList.push(data);
      // }
    },
    getLeftSelection() {
      return this.$refs.settingTable.getLeftSelection();
    },
    addSearchList() {
      this.$refs.newShowParam.openDialog(null, updateData => {
        this.settingList.push(updateData);
      });
    },
    setDisplayMsg(data, index) {
      this.$refs.newShowParam.openDialog(data, updateData => {
        this.settingList[index] = updateData;
      });
    }
  }
};
</script>
<style scoped></style>
