<template>
  <div style="display: inline-block">
    <el-dropdown>
      <el-button type="primary" style="margin-left: 8px">
        导入<i class="el-icon-arrow-down el-icon--right"></i>
      </el-button>
      <el-dropdown-menu slot="dropdown">
        <el-dropdown-item>
          <el-upload
            ref="fieldUpload"
            action=""
            :show-file-list="false"
            :auto-upload="false"
            :on-change="(file) => importPermissionXlsx(file)"
          >
            <span>字段权限</span>
          </el-upload>
        </el-dropdown-item>
        <el-dropdown-item>
         <el-upload
            ref="tableUpload"
            action=""
            :show-file-list="false"
            :auto-upload="false"
            :on-change="(file) => importTablePermissionXlsx(file)"
          >
            <span>子表操作权限</span>
          </el-upload>
        </el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>

    <el-dialog title="确定字段导入更改" :visible.sync="dialogVisible" width="90%" append-to-body>
      <div>
        <div style="margin-bottom: 8px; text-align: right;">
          <el-button @click="tableDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submit">确 定</el-button>
        </div>
        <el-table :data="diffData" style="width: 100%" :cell-class-name='handleCellClassName'>
          <template v-for="item of diffHeader">
            <el-table-column
              :label="item.label"
              :key="item.prop"
              :prop="item.prop"
              :width="item.width"
            >
              <template v-if="item.children">
                <el-table-column
                  v-for="child of item.children"
                  :width="child.width"
                  :label="child.label"
                  :key="child.prop"
                  :prop="child.prop"
                ></el-table-column>
              </template>
            </el-table-column>
          </template>
        </el-table>
      </div>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </div>
    </el-dialog>

     <el-dialog title="确定子表操作导入更改" :visible.sync="tableDialogVisible" width="90%" append-to-body>
      <div>
        <div style="margin-bottom: 8px; text-align: right;">
          <el-button @click="tableDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submit">确 定</el-button>
        </div>
        <el-table :data="diffTableData" style="width: 100%" :cell-class-name='handleCellClassName'>
          <template v-for="item of diffTableHeader" >
            <el-table-column
              :label="item.label"
              :key="item.prop"
              :prop="item.prop"
              :width="item.width"
            >
              <template v-if="item.children">
                <el-table-column
                  v-for="child of item.children"
                  :width="child.width"
                  :label="child.label"
                  :key="child.prop"
                  :prop="child.prop"

                ></el-table-column>
              </template>
            </el-table-column>
          </template>
        </el-table>
      </div>
       <div slot="footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { importPermissionXlsxAction, importTablePermissionXlsxAction } from "./index";
import common from "@/api/common";
export default {
  props: {
    defConfigData: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      combineConfig: null,
      dialogVisible: false,
      tableDialogVisible: false,
      diffData: [],
      diffHeader: [
        {
          label: "表名",
          prop: "tableKey",
        },
        {
          label: "表描述",
          prop: "tableName",
          width: 100,
        },
        {
          label: "节点名称",
          prop: "nodeName",
          width:120
        },
        {
          label: "节点id",
          prop: "nodeId",
          width: 120,
        },

        {
          label: "字段建模名",
          prop: "description",
          width: 100,
        },
        {
          label: "表单字段名",
          prop: "customFieldName",
          width: 100,
        },
        {
          label: "字段key",
          prop: "name",
          width: 100,
        },
        {
          label: "结果",
          prop: "result",
          width: 60,
        },
        {
          label: "可读",
          children: [
            {
              label: "旧",
              prop: "oldRead",
              width: 60,
            },
            {
              label: "新",
              prop: "newRead",
              width: 60,
            },
          ],
        },
        {
          label: "可写",
          children: [
            {
              label: "旧",
              prop: "oldWrite",
              width: 60,
            },
            {
              label: "新",
              prop: "newWrite",
              width: 60,
            },
          ],
        },
        {
          label: "必填",
          children: [
            {
              label: "旧",
              prop: "oldRequired",
              width: 60,
            },
            {
              label: "新",
              prop: "newRequired",
              width: 60,
            },
          ],
        },
      ],
      diffTableData: [],
      diffTableHeader: [
        {
          label: "表名",
          prop: "tableKey",
        },
        {
          label: "表描述",
          prop: "tableName",
          width: 100,
        },
        {
          label: "节点名称",
          prop: "nodeName",
          width:120
        },
        {
          label: "节点id",
          prop: "nodeId",
          width: 120,
        },
        {
          label: "添加",
          children: [
            {
              label: "旧",
              prop: "oldAdd",
              width: 60,
            },
            {
              label: "新",
              prop: "newAdd",
              width: 60,
            },
          ],
        },
        {
          label: "删除",
          children: [
            {
              label: "旧",
              prop: "oldDel",
              width: 60,
            },
            {
              label: "新",
              prop: "newDel",
              width: 60,
            },
          ],
        },
        {
          label: "必填",
          children: [
            {
              label: "旧",
              prop: "oldRequired",
              width: 60,
            },
            {
              label: "新",
              prop: "newRequired",
              width: 60,
            },
          ],
        },
        {
          label: "复制",
          children: [
            {
              label: "旧",
              prop: "oldCopy",
              width: 60,
            },
            {
              label: "新",
              prop: "newCopy",
              width: 60,
            },
          ],
        },
        {
          label: "隐藏",
          children: [
            {
              label: "旧",
              prop: "oldHidden",
              width: 60,
            },
            {
              label: "新",
              prop: "newHidden",
              width: 60,
            },
          ],
        },
      ],
    };
  },
  methods: {
    handleCellClassName({row, column}) {
      const keyMapList = [
        ['oldRead', 'newRead'],
        ['oldWrite', 'newWrite'],
        ['oldRequired', 'newRequired'],
        ['oldAdd', 'newAdd'],
        ['oldDel', 'newDel'],
        ['oldCopy', 'newCopy'],
        ['oldHidden', 'newHidden']
      ]
      if(column.property.indexOf('new') > -1) {
        const keyMap = keyMapList.find(item => item[1] === column.property)
        if(row[keyMap[0]] != row[keyMap[1]]) {
          return 'new'
        }
      }
    },
    reset() {
      this.diffData = [];
      this.diffTableData = [];
      this.combineConfig = null;
    },
    submit() {
      if(this.diffData.length > 0 || this.diffTableData.length > 0) {
        this.$emit("update-config-data", this.combineConfig);
      }
      this.dialogVisible = false;
      this.tableDialogVisible = false
    },
    async importPermissionXlsx(file) {
      this.reset();
      const postData = new FormData();
      postData.append("file", file.raw);
      const res = await this.$request()
        .setHeader({
          "Content-Type": "multipart/form-data",
        })
        .post(common.importExcel, postData);
      if (res.status) {
        const sheetData = res.data;
        const { combineConfig, diffData } = await importPermissionXlsxAction(
          sheetData,
          this.defConfigData
        );
        this.dialogVisible = true;
        this.combineConfig = combineConfig;
        this.diffData = diffData.map((item) => {
          return {
            nodeName: item.nodeName,
            nodeId: item.nodeId,
            tableName: item.tableName,
            tableKey: item.tableKey,
            description: item.field.description,
            customFieldName: item.field.customFieldName,
            name: item.field.name,
            result: item.result,
            oldRead:
              item.oldField.read &&
              item.oldField.read[0] &&
              item.oldField.read[0].type === "everyone"
                ? "所有人"
                : "否",
            newRead:
              item.field.read && item.field.read[0] && item.field.read[0].type === "everyone"
                ? "所有人"
                : "否",
            oldWrite:
              item.oldField.write &&
              item.oldField.write[0] &&
              item.oldField.write[0].type === "everyone"
                ? "所有人"
                : "否",
            newWrite:
              item.field.write && item.field.write[0] && item.field.write[0].type === "everyone"
                ? "所有人"
                : "否",
            oldRequired:
              item.oldField.required &&
              item.oldField.required[0] &&
              item.oldField.required[0].type === "everyone"
                ? "所有人"
                : "否",
            newRequired:
              item.field.required &&
              item.field.required[0] &&
              item.field.required[0].type === "everyone"
                ? "所有人"
                : "否",
          };
        });
      } else {
        this.$message.error("导入失败");
      }
      this.$refs.FieldUpload.clearFiles();
    },
    async importTablePermissionXlsx(file) {
      this.reset();
      const postData = new FormData();
      postData.append("file", file.raw);
      const res = await this.$request()
        .setHeader({
          "Content-Type": "multipart/form-data",
        })
        .post(common.importExcel, postData);
      if(res.status) {
        const sheetData = res.data;
        const { combineConfig, diffData } = await importTablePermissionXlsxAction(
          sheetData,
          this.defConfigData
        );
        this.tableDialogVisible = true;
        this.combineConfig = combineConfig;
        this.diffTableData = diffData.map((item) => {
          return {
            nodeName: item.nodeName,
            nodeId: item.nodeId,
            tableName: item.tableName,
            tableKey: item.tableKey,
            oldAdd: getTableConfigPermssionVal(item.oldTable.tablePermission, "add"),
            newAdd: getTableConfigPermssionVal(item.table.tablePermission, "add"),
            oldDel: getTableConfigPermssionVal(item.oldTable.tablePermission, "del"),
            newDel: getTableConfigPermssionVal(item.table.tablePermission, "del"),
            oldRequired: getTableConfigPermssionVal(item.oldTable.tablePermission, "required"),
            newRequired: getTableConfigPermssionVal(item.table.tablePermission, "required"),
            oldCopy: getTableConfigPermssionVal(item.oldTable.tablePermission, "copy"),
            newCopy: getTableConfigPermssionVal(item.table.tablePermission, "copy"),
            oldHidden: getTableConfigPermssionVal(item.oldTable.tablePermission, "hidden"),
            newHidden: getTableConfigPermssionVal(item.table.tablePermission, "hidden")
          };
        });

        function getTableConfigPermssionVal(arr, key) {
          const item = arr.find((item) => item.key === key);
          if(item) {
            return item.value ? "是" : "否"
          } else {
            return "否"
          }
        }

      } else {
        this.$message.error("导入失败");
      }
       this.$refs.tableUpload.clearFiles();
    }
  },
};
</script>
<style lang="scss">
.new {
  background-color: aquamarine !important;
}
</style>
