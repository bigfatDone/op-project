<template>
  <div>
    <el-button
      class="exportButton"
      type="primary"
      size="mini"
      @click.stop="exportTemplate()"
    >
      下载导入模板
    </el-button>
    <el-button
      class="exportButton"
      type="primary"
      size="mini"
      @click.stop="importData()"
      v-if="permissionImport"
    >
      导入
    </el-button>
    <el-button
      class="exportButton"
      type="primary"
      size="mini"
      @click.stop="exportToExcel()"
    >
      导出
    </el-button>
    <input
      type="file"
      accept="xlsx/xls"
      name="file"
      v-show="false"
      ref="fileToUpload"
      @change="fileSelected"
    />
    <div v-loading="loading" style="margin-top: 15px;">
      <op-table :data="data" :row-style="rowStyle" :stripe="false">
        <op-column
          v-for="(column, index) in tableList"
          :key="index"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :fixed="column.fixed"
        ></op-column>
      </op-table>
      <el-pagination
        v-if="total > 0"
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="searchParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="searchParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  getCurrentInstance,
  onMounted,
  computed,
  watch
} from "vue-demi";
import collaborative from "@/api/collaborative";
import req from "@/request.js";
import { Loading, Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission";
import exportExcel from "@/excel/commonExport";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
export default defineComponent({
  mixins: [Permission],
  props: {
    type: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const { proxy } = getCurrentInstance();
    const { $refs } = proxyGetCurrentInstance();
    const loading = ref(false);
    const fileToUpload = ref(null);
    const searchParams = ref({
      pageNo: 1,
      pageSize: 20
    });
    const total = ref(0);
    const getPermission = type => {
      return proxy.hasPermission(
        `businessConfig-${props.type}-${type}-button`,
        "ASSP_CS"
      );
    };
    const expireButton = (h, domProps) => {
      if (
        getPermission("expire") &&
        ((props.type === "fwsfwqy" && domProps.row.status === "EFFECTIVE") ||
          (props.type === "nwrypz" && domProps.row.enableStatus))
      ) {
        return h(
          "el-button",
          {
            props: {
              type: "text"
            },
            on: {
              click: () => {
                expireData(domProps.row);
              }
            }
          },
          "失效"
        );
      }
      return "";
    };
    const tableList = computed(() => {
      switch (props.type) {
        case "fwsfwqy":
          return [
            {
              name: "序号",
              type: "index"
            },
            {
              name: "操作",
              template: expireButton,
              width: 100
            },
            { name: "服务商名称", key: "serviceProvider.name" },
            { name: "服务商编码", key: "serviceProvider.code" },
            { name: "事业部", key: "belongMarketClassifyName" },
            { name: "大渠道", key: "bigChannelName" },
            { name: "中渠道", key: "channelCodeName" },
            { name: "服务区域·省市区", key: "regionCodeName" },
            {
              name: "状态",
              key: "statusName",
              width: 100
            },
            { name: "更新时间", key: "lastUpdateDt", type: "date" },
            { name: "更新人", key: "lastUpdator" }
          ];
        case "nwrypz":
          return [
            {
              name: "序号",
              type: "index"
            },
            {
              name: "操作",
              template: expireButton,
              width: 100
            },
            { name: "员工名称", key: "employee" },
            { name: "员工工号", key: "employeeNo" },
            { name: "事业部", key: "belongMarketClassifyName" },
            { name: "大渠道", key: "channel1" },
            { name: "中渠道", key: "channel2" },
            { name: "省份", key: "province" },
            {
              name: "状态",
              key: "enableStatus",
              template: (h, prop) => {
                return prop.row.enableStatus ? "有效" : "无效";
              },
              width: 100
            },
            {
              name: "更新时间",
              key: "updateTime",
              template: (h, prop) => {
                return h(
                  "span",
                  prop.row.updateTime
                    ? prop.row.updateTime
                    : prop.row.createTime
                );
              }
            },
            {
              name: "更新人",
              key: "lastUpdator",
              template: (h, prop) => {
                return h(
                  "span",
                  prop.row.lastUpdator ? prop.row.lastUpdator : prop.row.creator
                );
              }
            }
          ];
        default:
          return [];
      }
    });
    const data = ref([]);
    const permissionImport = ref(false);

    const exportTemplate = () => {
      const downloadTemplate = {
        nwrypz: `${window.context.oss}XRCC/%E5%86%85%E5%8A%A1%E4%BA%BA%E5%91%98%E9%85%8D%E7%BD%AE%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx`,
        fwsfwqy:
          `${window.context.oss}XRCC/002b6bf41b4f454ca7af259cdfcdd981.xlsx`
      };
      const title = {
        nwrypz: "内务人员配置导入模板.xlsx",
        fwsfwqy: "服务商服务区域配置导入模板.xlsx"
      };
      req.downloadFile(downloadTemplate[props.type], title[props.type]);
    };
    const importData = () => {
      $refs.fileToUpload.value = "";
      $refs.fileToUpload.click();
    };
    const fileSelected = () => {
      var file = $refs.fileToUpload.files[0];
      var array = file.name.split(".");
      var ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      var formData = new FormData();
      formData.append("file", file);
      if (props.type === "fwsfwqy") {
        loading.value = true;
        collaborative
          .assignmentRuleImport(formData)
          .then(res => {
            if (res.status && res.data.status) {
              Message({
                message: "操作成功",
                type: "success"
              });
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      } else if (props.type === "nwrypz") {
        loading.value = true;
        collaborative
          .importInnerService(formData)
          .then(res => {
            if (res.status && res.data.success) {
              Message({
                message: "操作成功",
                type: "success"
              });
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      }
    };
    const exportToExcel = () => {
      if (props.type === "fwsfwqy") {
        loading.value = true;
        collaborative
          .assignmentRuleExport({})
          .then(res => {
            exportExcel(res.data, `导出服务商服务区域`);
          })
          .finally(() => {
            loading.value = false;
          });
      } else if (props.type === "nwrypz") {
        loading.value = true;
        collaborative
          .exportInnerService({})
          .then(res => {
            exportExcel(res.data, `导出内务人员配置`);
          })
          .finally(() => {
            loading.value = false;
          });
      }
    };
    const expireData = row => {
      if (props.type === "fwsfwqy") {
        assignmentRuleupdate(row);
      } else if (props.type === "nwrypz") {
        invalidInnerService(row);
      }
    };
    const assignmentRuleupdate = row => {
      loading.value = true;
      collaborative
        .assignmentRuleupdate({
          id: row.id,
          status: "INVALID"
        })
        .then(res => {
          if (res.status && res.data.status) {
            Message({
              message: "操作成功",
              type: "success"
            });
            search();
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const invalidInnerService = row => {
      loading.value = true;
      collaborative
        .invalidInnerService(row)
        .then(res => {
          if (res.status && res.data.success) {
            Message({
              message: "操作成功",
              type: "success"
            });
            search();
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const search = () => {
      if (props.type === "fwsfwqy") {
        assignmentRulePage();
      } else if (props.type === "nwrypz") {
        getInnerServiceList();
      }
    };
    const assignmentRulePage = () => {
      loading.value = true;
      collaborative
        .assignmentRulePage({
          pageNo: searchParams.value.pageNo,
          pageSize: searchParams.value.pageSize
        })
        .then(res => {
          console.log(res);
          if (res.status && res.data.status) {
            data.value = res.data.data.records;
            total.value = res.data.data.pages;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const getInnerServiceList = () => {
      loading.value = true;
      collaborative
        .getInnerServiceList({
          pageNumber: searchParams.value.pageNo,
          pageSize: searchParams.value.pageSize
        })
        .then(res => {
          console.log(res);
          if (res.status && res.data.success) {
            data.value = res.data.result.content;
            total.value = res.data.result.totalElements;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const rowStyle = ({ row, rowIndex }) => {
      if (
        (props.type === "fwsfwqy" && row.status !== "EFFECTIVE") ||
        (props.type === "nwrypz" && !row.enableStatus)
      ) {
        return { color: "#C0C0C0" };
      }
    };
    watch(
      () => props.type,
      (nval, oval) => {
        searchParams.value.pageNo = 1;
        search();
      }
    );
    onMounted(() => {
      permissionImport.value = getPermission("import");
      search();
    });
    return {
      data,
      loading,
      tableList,
      rowStyle,
      exportTemplate,
      importData,
      exportToExcel,
      permissionImport,
      searchParams,
      fileSelected,
      fileToUpload,
      total,
      search
    };
  }
});
</script>
