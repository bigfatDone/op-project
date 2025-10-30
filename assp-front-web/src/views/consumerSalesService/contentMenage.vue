<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="3">
          <el-cascader
            v-model="marketParams.bannerId"
            :options="columnData"
            placeholder="栏目分类"
            :props="{ checkStrictly: true, label: 'name', value: 'id' }"
            clearable
          ></el-cascader>
        </el-col>
        <el-col :span="3">
          <el-select
            clearable
            v-model="marketParams.category"
            style="width:100%;"
            placeholder="产品分类"
          >
            <el-option label="百货电器" value="CDBH"></el-option>
            <el-option label="智能马桶" value="ZNMT"></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-cascader
            clearable
            v-model="marketParams.lableId"
            :options="labelData"
            placeholder="标签"
            :props="{ checkStrictly: true, label: 'name', value: 'id' }"
          ></el-cascader>
        </el-col>
        <el-col :span="3">
          <el-select
            clearable
            v-model="marketParams.status"
            style="width:100%;"
            placeholder="状态"
          >
            <el-option label="已发布" value="PUBLISHED"></el-option>
            <el-option label="已下架" value="PULLED"></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.lastUpdator"
            placeholder="更新人姓名模糊查询"
          ></el-input>
        </el-col>
        <el-col style="width:410px;">
          <span class="createTimelabel">更新时间：</span>
          <el-date-picker
            style="width:300px;"
            class="datePick"
            v-model="installTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="selectedExpectTime"
          >
          </el-date-picker>
        </el-col>

        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.name"
            placeholder="内容名称模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.productModel"
            placeholder="内容对应型号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" @click="search()">查询</el-button>
          <el-button type="primary" @click="exportData">导出</el-button>
          <el-button type="primary" @click="createContent">+创建</el-button>
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
      <op-table :data="tableData" :loading="loading">
        <op-column
          v-for="(column, index) in tableHeader"
          :key="index"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :fixed="column.fixed"
        ></op-column>
        <op-column
          fixed="right"
          label="操作"
          label-class-name="handleCol"
          :width="300"
        >
          <template slot-scope="scope">
            <el-button
              size="mini"
              type="danger"
              v-if="
                scope.row.status === 'PUBLISHED' &&
                  hasPermission('contentMenage-down-button', 'ASSP_CS')
              "
              @click="contentDown(scope.row)"
              >下架
            </el-button>
            <el-button
              size="mini"
              type="danger"
              v-if="
                scope.row.status === 'PULLED' &&
                  hasPermission('contentMenage-up-button', 'ASSP_CS')
              "
              @click="contentUp(scope.row)"
              >上架
            </el-button>
            <el-button
              size="mini"
              type="primary"
              @click="editContent(scope.row)"
              v-if="hasPermission('contentMenage-edit-button', 'ASSP_CS')"
              >编辑
            </el-button>
            <el-button size="mini" type="primary" @click="copy(scope.row)"
              >复制
            </el-button>
            <el-button
              size="mini"
              type="danger"
              @click="remove(scope.row)"
              v-if="hasPermission('contentMenage-delete-button', 'ASSP_CS')"
              >删除
            </el-button>
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="marketParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="marketParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { useRouter } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";
import library from "./hooks/library.js";
import { Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission";

export default defineComponent({
  name: "contentMenage",
  mixins: [Permission],
  components: {},
  props: {
    id: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      bannerId: [],
      lableId: []
    });
    const serverType = ref("");
    const total = ref(0);
    const router = useRouter();
    const tableData = ref([]);
    const tableHeader = [
      {
        name: "序号",
        type: "index",
        fixed: "left"
      },
      { name: "内容名称", width: 160, key: "name", fixed: "left" },
      { name: "内容对应型号", width: 160, key: "productModel" },
      { name: "栏目分类", width: 160, key: "banners" },
      {
        name: "产品分类",
        width: 160,
        key: "category",
        template: (h, props) => {
          return translateCategory(props.row.category);
        }
      },
      { name: "标签", width: 160, key: "labels" },
      {
        name: "状态",
        width: 160,
        key: "status",
        template: (h, props) => {
          return translateStatus(props.row.status);
        }
      },
      {
        name: "浏览次数",
        width: 160,
        key: "viewCount",
        template: (h, props) => {
          return String(props.row.viewCount);
        }
      },
      {
        name: "最后更新时间",
        width: 200,
        key: "lastUpdateDt",
        type: "date"
      },
      { name: "更新人", width: 160, key: "creator" }
    ];
    const loading = ref(false);
    let installTimes = ref([]);
    let params = ref({});

    const search = () => {
      loading.value = true;
      params.value = JSON.parse(JSON.stringify(marketParams.value));
      formatParams();
      consumerSalesService
        .contentPage(params.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const translateCategory = value => {
      let text = "";
      switch (value) {
        case "CDBH":
          text = "百货电器";
          break;
        case "ZNMT":
          text = "智能马桶";
          break;
        default:
          break;
      }
      return text;
    };
    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "PUBLISHED":
          text = "已上架";
          break;
        case "PULLED":
          text = "已下架";
          break;
        default:
          break;
      }
      return text;
    };

    const contentDown = row => {
      MessageBox.confirm(
        "下架后，客户端将查不到这个内容。是否确认下架?",
        "系统提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(() => {
        loading.value = true;
        consumerSalesService
          .pullContent({ id: row.id })
          .then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success("成功下架");
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };
    const contentUp = row => {
      // 原型没说，不敢擅自做主，弹窗先注释掉
      // MessageBox.confirm(
      //   "是否确认上架?",
      //   "系统提示",
      //   {
      //     confirmButtonText: "确定",
      //     cancelButtonText: "取消",
      //     type: "warning"
      //   }
      // ).then(() => {
      loading.value = true;
      consumerSalesService
        .upContent({ id: row.id })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            Message.success("操作成功");
            search();
          }
        })
        .finally(() => {
          loading.value = false;
        });
      // });
    };
    const remove = row => {
      MessageBox.confirm("删除后数据不可恢复，是否确定删除?", "系统提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        loading.value = true;
        consumerSalesService
          .deleteContent({ id: row.id })
          .then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success("删除成功");
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };
    const copy = row => {
      let params = {
        name: "",
        bannerIds: "",
        banners: "",
        productModel: "",
        category: "",
        labelIds: "",
        labels: "",
        remark: "",
        type: ""
      };
      for (var key in row) {
        params[key] = row[key];
      }
      consumerSalesService
        .createContentPage(params)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            Message.success("复制成功");
            search();
          }
        })
        .finally(() => {});
    };
    const selectedExpectTime = val => {
      if (val !== null && installTimes.value[1]) {
        installTimes.value[1] = installTimes.value[1] + 86399999;
      }
    };

    const formatParams = () => {
      params.value.bannerId =
        params.value.bannerId[params.value.bannerId.length - 1];
      params.value.lableId =
        params.value.lableId[params.value.lableId.length - 1];
      if (installTimes.value !== null) {
        marketParams.value.startDt = installTimes.value[0];
        marketParams.value.endDt = installTimes.value[1];
      }
    };
    const exportData = () => {
      params.value = JSON.parse(JSON.stringify(marketParams.value));
      formatParams();
      var date = new Date();
      var year = String(date.getFullYear());
      var month = String(date.getMonth() + 1);
      var strDate = String(date.getDate());
      if (month < 10) {
        month = "0" + month;
      }
      if (strDate < 10) {
        strDate = "0" + strDate;
      }
      let time = year + month + strDate;
      loading.value = true;
      consumerSalesService
        .contentExport(marketParams.value)
        .then(res => {
          if (res.status === 200) {
            const eleLink = document.createElement("a");
            eleLink.download = "内容管理导出" + time + ".xlsx";
            eleLink.style.display = "none";
            eleLink.href = URL.createObjectURL(res.data);
            document.body.appendChild(eleLink);
            eleLink.click();
            document.body.removeChild(eleLink);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const createContent = type => {
      const _query = {};
      router.push({
        name: "consumerSalesServiceContentCreate"
      });
    };
    const editContent = row => {
      router.push({
        name: "consumerSalesServiceContentEdit",
        query: row
      });
    };
    // 判断是集团端/还是经销商端
    const judgementServerType = () => {
      user.attributes.departmentType === "oppein"
        ? (serverType.value = "group")
        : (serverType.value = "agent");
    };
    const { columnData, labelData } = library();

    judgementServerType();
    search();
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      translateStatus,
      installTimes,
      selectedExpectTime,
      exportData,
      serverType,
      judgementServerType,
      translateCategory,
      columnData,
      labelData,
      params,
      remove,
      contentDown,
      copy,
      createContent,
      editContent,
      contentUp
    };
  }
});
</script>
<style lang="scss" scoped>
.datePick {
  width: calc(100% - 68px);
}
.market-list {
  padding: 15px;
  .search-container {
    .el-row .el-col {
      margin-bottom: 15px;
    }
  }
  .pagination {
    text-align: right;
  }
}
.title {
  font-size: 14px;
}
.createTimelabel {
  display: inline-block;
  width: 68px;
}
</style>
