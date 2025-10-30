<template>
  <el-dialog
    :visible.sync="dialogVisible"
    width="50%"
    center
    custom-class="dataReportDialog"
    v-loading="dialogLoading"
  >
    <div slot="title" class="dialogTitle">
      <div class="title">{{ title }}</div>
      <div class="downloadBtn">
        <el-button
          v-if="hasPermission('infoDataReport_download')"
          type="primary"
          @click="handleDownload"
          >下载</el-button
        >
      </div>
    </div>
    <div>
      <el-table
        :data="tableData"
        :span-method="objectSpanMethod"
        border
        style="width: 100%;"
        :row-class-name="tableRowClassName"
        :max-height="windowHight * 0.6"
      >
        <el-table-column
          prop="belongSalesDepartment"
          label="所属经销部"
          width="180"
        >
        </el-table-column>
        <el-table-column prop="belongLine" label="所属线别"> </el-table-column>
        <el-table-column prop="belongDepartment" label="所属部门">
        </el-table-column>
        <el-table-column prop="alreadyPublishCount" label="已发函数量">
        </el-table-column>
        <el-table-column prop="notFeedbackYetCount" label="未确认数量">
        </el-table-column>
        <el-table-column prop="alreadyFeedbackCount" label="已确认数量">
        </el-table-column>
        <el-table-column prop="completedPercentage" label="完成率">
        </el-table-column>
        <el-table-column prop="ranking" label="排名"> </el-table-column>
      </el-table>
    </div>
  </el-dialog>
</template>

<script>
import { computed, defineComponent, ref, onMounted } from "vue-demi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import XLSX from "xlsx-js-style";
import Permission from "@/mixins/permission";

export default defineComponent({
  name: "dataReport",
  mixins: [Permission],
  setup(props) {
    const dialogVisible = ref(false);
    const title = ref("");
    const tableData = ref([]);
    const rowObj = ref({});
    const dialogLoading = ref(false);
    const windowHight = computed(() => {
      return window.innerHeight;
    });
    const objectSpanMethod = ({ row, column, rowIndex, columnIndex }) => {
      if (columnIndex === 0) {
        return {
          rowspan: row.rowspan,
          colspan: 1
        };
      }
    };
    const tableRowClassName = ({ row, rowIndex }) => {
      if (row.counter) {
        return "regionalTotal";
      }
      if (rowIndex === tableData.value.length - 1) {
        return "totalTotal";
      }
      return "";
    };
    const getDataReport = row => {
      dialogVisible.value = true;
      title.value = row.title;
      rowObj.value = row;
      infoFeedbackManage.infoReportDetail({ id: row.id }).then(res => {
        if (res.status) {
          res.data.forEach(item => {
            item.completedPercentage = `${item.completedPercentage}%`;
          });
          res.data[res.data.length - 1].counter = false;
          tableData.value = res.data;
        }
      });
    };
    const handleDownload = async () => {
      dialogLoading.value = true;
      await toDownload(rowObj.value);
      dialogLoading.value = false;
    };
    const toDownload = row => {
      return new Promise((resolve, reject) => {
        infoFeedbackManage.infoReportDetail({ id: row.id }).then(res => {
          if (res.status) {
            res.data.forEach(item => {
              item.completedPercentage = `${item.completedPercentage}%`;
            });
            res.data[res.data.length - 1].counter = false;
            // 表字段
            const execlKeyList = [
              "belongSalesDepartment",
              "belongLine",
              "belongDepartment",
              "alreadyPublishCount",
              "notFeedbackYetCount",
              "alreadyFeedbackCount",
              "completedPercentage",
              "ranking"
            ];
            // 表数据
            let execlData = [];
            res.data.forEach((item, index) => {
              let currentData = [];
              let fgColor = "ffffff";
              if (item.counter) {
                fgColor = "f0f9eb";
              } else if (res.data.length === index + 1) {
                fgColor = "fdf5e6";
              }
              execlKeyList.forEach(key => {
                let execlValue = item[key];
                if (execlValue === null) {
                  execlValue = "";
                }
                currentData.push({
                  v: execlValue,
                  t: "s",
                  s: {
                    alignment: {
                      vertical: "center" // 垂直居中
                    },
                    fill: {
                      fgColor: { rgb: fgColor }
                    },
                    border: {
                      top: { style: "thin" },
                      bottom: { style: "thin" },
                      left: { style: "thin" },
                      right: { style: "thin" }
                    }
                  }
                });
              });
              execlData.push(currentData);
            });
            // 表头
            const execlHeader = [
              [
                {
                  v: row.title,
                  t: "s",
                  s: {
                    alignment: {
                      horizontal: "center"
                    },
                    fill: {
                      fgColor: { rgb: "eeeeee" }
                    },
                    border: {
                      top: { style: "thin" },
                      bottom: { style: "thin" },
                      left: { style: "thin" },
                      right: { style: "thin" }
                    }
                  }
                }
              ],
              []
            ];
            const towExeclHeaderLabel = [
              "所属经销部",
              "所属线别",
              "所属部门",
              "已发函数量",
              "未确认数量",
              "已确认数量",
              "完成率",
              "排名"
            ];
            towExeclHeaderLabel.forEach(item => {
              execlHeader[1].push({
                v: item,
                t: "s",
                s: {
                  border: {
                    top: { style: "thin" },
                    bottom: { style: "thin" },
                    left: { style: "thin" },
                    right: { style: "thin" }
                  }
                }
              });
            });
            // 将表头添加到表数据中
            execlData.unshift(...execlHeader);
            // aoa_to_sheet 将二维数组转成 sheet
            const sheet = XLSX.utils.aoa_to_sheet(execlData);
            // 设置合并单元格,r行1，c列-
            let merges = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }];
            res.data.forEach((item, index) => {
              if (item.rowspan !== 1) {
                merges.push({
                  s: { r: index + 1 + 1, c: 0 }, // 加表头，加标题
                  e: { r: index + 1 + item.rowspan, c: 0 }
                });
              }
            });
            sheet["!merges"] = merges; // 将merges添加到sheet中
            // 设置列宽
            const cols = [
              { wch: 30 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 },
              { wch: 15 }
            ];
            sheet["!cols"] = cols; // 将cols添加到sheet中
            const workbook = XLSX.utils.book_new(); // 创建虚拟的 workbook
            XLSX.utils.book_append_sheet(workbook, sheet, "Sheet1"); // 向 workbook 中添加 sheet
            XLSX.writeFile(workbook, `${row.title}数据表.xlsx`); // 导出 workbook
            resolve(true);
          } else {
            reject(false);
          }
        });
      });
    };
    return {
      dialogVisible,
      title,
      tableData,
      rowObj,
      dialogLoading,
      windowHight,
      objectSpanMethod,
      tableRowClassName,
      getDataReport,
      handleDownload,
      toDownload
    };
  }
});
</script>

<style scoped>
/*/deep/.dataReportDialog {*/
/*  max-height: 70vh;*/
/*  overflow-y: scroll;*/
/*  overflow-x: hidden;*/
/*}*/
/deep/.regionalTotal {
  background-color: #f0f9eb;
}
/deep/.totalTotal {
  background-color: #fdf5e6;
}
.dialogTitle {
  display: flex;
  padding-left: 40px;
  padding-right: 40px;
}
.title {
  flex: 1;
  padding-right: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.downloadBtn {
  width: 60px;
}
</style>
