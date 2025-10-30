<template>
  <el-dialog
    width="1040px"
    top="8vh"
    title="显示格式化编辑"
    :visible="dialogVisible"
    :before-close="handleClose"
    :close-on-click-modal="false"
    append-to-body
  >
    <el-form
      ref="addForm"
      :style="'width:1040px;min-height: 300px'"
      :model="tableList"
      :inline="true"
      data-vv-scope="editShowData"
    >
      <ht-form-item label="字段名称" label-width="140px">
        <div class="ht">{{ fieldName }}</div>
      </ht-form-item>
      <ht-form-item label="字段描述" label-width="140px">
        <div class="ht">{{ fieldDesc }}</div>
      </ht-form-item>
      <ht-form-item label="格式化类型" label-width="140px">
        <ht-radio
          v-model="tableList.type"
          :options="[
            { key: 'DIC', value: '数据字典' },
            { key: 'FIX', value: '固定选项' },
            { key: 'SEA', value: '查询字段' },
            { key: 'TIME', value: '日期时间' },
            { key: 'URL', value: '超链接' },
            { key: 'SCR', value: '格式化脚本' }
          ]"
        />
      </ht-form-item>
      <ht-form-item
        key="displayDic"
        label="选择数据字典"
        label-width="140px"
        v-if="tableList.type == 'DIC'"
      >
        <ht-select
          v-model="tableList.dicKey"
          :options="dicKeyOptions"
          filterable
          allow-create
          validate="required"
          class="ht"
        />
      </ht-form-item>
      <ht-form-item
        key="condition"
        label="选择查询字段"
        label-width="140px"
        v-if="tableList.type == 'SEA'"
      >
        <ht-select
          v-model="tableList.condition"
          :options="conditionOptions"
          validate="required"
          class="ht"
        />
      </ht-form-item>
      <ht-form-item
        key="formatTime"
        label="时间格式"
        label-width="140px"
        v-if="tableList.type == 'TIME'"
      >
        <ht-input
          v-model="tableList.forTime"
          class="ht"
          placeholder="请输入时间格式"
          validate="required"
        ></ht-input>
        <div>年：y, 月： M, 日：d, 时：H, 分: m, 秒：s</div>
        <div>例如2022-01-01 23:00:00 格式为yyyy-MM-dd HH:mm:ss</div>
      </ht-form-item>
      <ht-form-item
        key="scriptTypeWarp"
        label="脚本类型"
        label-width="140px"
        v-if="tableList.type == 'SCR'"
      >
        <div style="width: 600px">
          <ht-radio
            key="scriptType"
            v-model="tableList.scType"
            :options="[
              { key: 'TEXT', value: '纯文本' },
              { key: 'RTEXT', value: '自定义样式' }
            ]"
            validate="required"
          />
        </div>
      </ht-form-item>
      <ht-form-item
        key="scrptText"
        label="格式化脚本"
        label-width="140px"
        v-if="tableList.type == 'SCR'"
      >
        <div style="width: 800px">
          <custom-script
            ref="showPageScript"
            v-model="tableList.script"
            id="show_page_script"
            className="scriptWarp"
          />
        </div>
      </ht-form-item>
      <ht-form-item
        key="urlAttrName"
        label="链接属性名"
        label-width="140px"
        v-if="tableList.type == 'URL'"
      >
        <ht-input
          v-model="tableList.urlAttr"
          class="ht"
          placeholder="链接属性名"
          validate="required"
        ></ht-input>
      </ht-form-item>
      <ht-form-item
        key="fixTable"
        label="固定选项"
        label-width="140px"
        v-if="tableList.type == 'FIX'"
      >
        <el-button
          icon="el-icon-plus"
          size="small"
          type="primary"
          style="margin-bottom: 10px"
          @click="addDisplayList"
          >添加固定选项</el-button
        >
        <el-table
          ref="displayTable"
          border
          :data="tableList.fixList"
          tooltip-effect="dark"
          style="width: 800px"
        >
          <el-table-column prop="key" label="属性值(key)" width="260">
            <template scope="scope">
              <el-input
                v-model="scope.row.key"
                placeholder="请输入属性值"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="value" label="对应名称(value)" width="260">
            <template scope="scope">
              <el-input
                v-model="scope.row.value"
                placeholder="请输入对应名称"
              ></el-input>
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
      </ht-form-item>
    </el-form>
    <div
      slot="footer"
      class="dialog-footer"
      style="margin-right: 30px; text-align: right"
    >
      <ht-save-button scope-name="editShowData" @before-save-data="handleUpdate"
        >保 存</ht-save-button
      >
      <el-button @click="handleClose">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import utils from "@/utils.js";
const CustomScript = () => import("@/components/common/CustomScript");
export default {
  components: { CustomScript },
  props: {
    updateData: Function
  },
  data() {
    return {
      dialogVisible: false,
      tableList: {},
      conditionOptions: [],
      dicKeyOptions: [],
      fieldName: "",
      fieldDesc: ""
    };
  },
  methods: {
    openDialog(data, row) {
      console.log(row);
      this.fieldName = row.fieldName;
      this.fieldDesc = row.fieldDesc;
      this.tableList = row.setting
        ? utils.deepClone(row.setting)
        : {
            type: "DIC",
            dicKey: "",
            condition: "",
            forTime: "",
            scType: "TEXT",
            script: "",
            urlAttr: "",
            fixList: []
          };
      let conditionOptions = [];
      data.forEach(item => {
        if (item.fieldName && item.ct == "select") {
          conditionOptions.push({
            key: item.fieldName,
            value: item.fieldDesc
              ? item.fieldName + "(" + item.fieldDesc + ")"
              : item.fieldName
          });
        }
      });
      this.conditionOptions = conditionOptions;
      this.dialogVisible = true;
      if (!this.dicKeyOptions || !this.dicKeyOptions.length) {
        this.loadAllDic();
      }
    },
    handleUpdate() {
      this.updateData(utils.deepClone(this.tableList));
      this.dialogVisible = false;
    },
    handleClose() {
      this.dialogVisible = false;
    },
    loadAllDic() {
      this.$store.dispatch("menu/actionLoadBpmDic").then(res => {
        if (!res || res.length) return;
        for (let key in res) {
          this.dicKeyOptions.push({ key: key, value: key });
        }
      });
    },
    addDisplayList() {
      this.tableList.fixList.push({ value: "", key: "" });
    },
    //显示字段排序
    sort(index, type) {
      if ("up" == type) {
        if (index === 0) {
          this.$message({
            message: "已经是列表中第一位",
            type: "warning"
          });
        } else {
          let temp = this.tableList.fixList[index - 1];
          this.$set(
            this.tableList.fixList,
            index - 1,
            this.tableList.fixList[index]
          );
          this.$set(this.tableList.fixList, index, temp);
        }
      } else {
        if (index === this.tableList.fixList.length - 1) {
          this.$message({
            message: "已经是列表中最后一位",
            type: "warning"
          });
        } else {
          let i = this.tableList.fixList[index + 1];
          this.$set(
            this.tableList.fixList,
            index + 1,
            this.tableList.fixList[index]
          );
          this.$set(this.tableList.fixList, index, i);
        }
      }
    },
    //删除显示字段
    remove(index) {
      this.tableList.fixList.splice(index, 1);
    }
  }
};
</script>

<style lang="scss" scoped>
.ht {
  width: 320px;
}
.scriptWarp >>> .CodeMirror {
  font-family: monospace;
  height: 300px !important;
  line-height: 16px;
}
</style>
