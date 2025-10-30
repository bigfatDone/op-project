<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10" type="flex" justify="space-between">
        <el-col>
          <el-col :span="4">
            <el-input
              clearable
              v-model="marketParams.brandKey"
              placeholder="品牌名称关键字模糊查询"
            ></el-input>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="search()">查询</el-button>
            <el-button
              type="primary"
              @click="addBrand"
              v-if="
                hasPermission('productionBrandMenage-add-button', 'ASSP_CS')
              "
              >+添加</el-button
            >
          </el-col>
        </el-col>
        <el-button
          v-if="showBack"
          style="height: 32px"
          icon="el-icon-back"
          @click="router.go(-1)"
          >返回</el-button
        >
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
          width="150"
          label-class-name="handleCol"
        >
          <template slot-scope="scope">
            <el-button
              type="text"
              @click="editBrand(scope.row)"
              v-if="
                hasPermission('productionBrandMenage-edit-button', 'ASSP_CS')
              "
              >编辑
            </el-button>
            <el-button
              :disabled="scope.row.status === 'CANCELLED'"
              type="text"
              v-if="
                hasPermission('productionBrandMenage-remove-button', 'ASSP_CS')
              "
              @click="cancelled(scope.row)"
              >作废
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
    <fileViewDialog
      :fileUrlLists="fileUrlLists"
      :fileViewDialogVisible.sync="fileViewDialogVisible"
    ></fileViewDialog>
    <el-dialog
      :title="handleType === 'add' ? '添加品牌' : '编辑品牌'"
      :visible.sync="dialogFormVisible"
    >
      <el-form :model="form" ref="contentForm" :rules="rules">
        <el-form-item label="品牌名称" label-width="150px" prop="brandName">
          <el-input
            v-model="form.brandName"
            autocomplete="off"
            maxlength="20"
            show-word-limit
          ></el-input>
        </el-form-item>
        <el-form-item label="品牌编码" label-width="150px" prop="brand">
          <el-input
            v-if="handleType === 'add'"
            v-model="form.brand"
            autocomplete="off"
            maxlength="20"
            show-word-limit
          ></el-input>
          <span v-else>{{ form.brand }}</span>
        </el-form-item>
        <el-form-item label="品类" label-width="150px" prop="category">
          <el-select v-model="form.category" placeholder="请选择品类">
            <el-option label="百货电器" value="CDBH"></el-option>
            <el-option label="智能马桶" value="ZNMT"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="类型" label-width="150px" prop="type">
          <el-select v-model="form.type" placeholder="请选择类型">
            <el-option label="集团内部品牌" value="GROUP"></el-option>
            <el-option label="外部合作品牌" value="OUTER"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          class="contentWrap"
          label="品牌图片"
          prop="brandPictureList"
          label-width="150px"
        >
          <span>(1张)</span>
          <op-file-upload
            :maxLength="1"
            v-model="form.brandPictureList"
            size="mini"
            business-type="Public"
            sysPlatForm="ASSP"
            businessType="Public"
          ></op-file-upload>
        </el-form-item>
        <el-form-item
          class="contentWrap"
          label="品牌公众号二维码"
          prop="brandQrcodeList"
          label-width="150px"
        >
          <span>(1张)</span>
          <op-file-upload
            :maxLength="1"
            v-model="form.brandQrcodeList"
            size="mini"
            business-type="Public"
            sysPlatForm="ASSP"
            businessType="Public"
          ></op-file-upload>
        </el-form-item>
        <el-form-item
          label="售后联系电话"
          label-width="150px"
          prop="phoneNumber"
        >
          <el-input
            v-model="form.phoneNumber"
            autocomplete="off"
            maxlength="50"
            show-word-limit
          ></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="save">保 存</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  onActivated,
  onMounted,
  watch
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
import fileViewDialog from "@/views/consumerSalesService/components/fileViewDialog";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import ucApi from "@/api/uc";
import stashDialog from "./components/stashDialog";
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector";
import { Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission";
import { computed } from "vue-demi";

export default defineComponent({
  name: "productionBrandMenage",
  mixins: [Permission],
  components: { fileViewDialog, stashDialog, EipUserAllSelector },
  setup(props) {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      brandKey: ""
    });
    const total = ref(0);
    const serverType = ref("");
    const tableData = ref([]);
    const tableHeader = [
      {
        name: "序号",
        type: "index"
      },
      {
        name: "品牌",
        width: 160,
        key: "brandName"
      },
      {
        name: "品类",
        width: 160,
        key: "category",
        template: (h, props) => {
          return h("span", {}, translateCategory(props.row.category));
        }
      },
      {
        name: "类型",
        width: 200,
        key: "type",
        template: (h, props) => {
          return h("span", {}, translateType(props.row.type));
        }
      },
      {
        name: "品牌图片",
        width: 120,
        key: "brandPicture",
        template: (h, props) => {
          return h(
            "el-button",
            {
              props: {
                type: "text",
                size: "small"
              },
              on: {
                click: () => {
                  getInstallOrderAttachment(props.row, "brandPicture");
                }
              }
            },
            "查看"
          );
        }
      },
      {
        name: "品牌公众号二维码",
        width: 120,
        key: "companyProcessersDepartment",
        template: (h, props) => {
          return h(
            "el-button",
            {
              props: {
                type: "text",
                size: "small"
              },
              on: {
                click: () => {
                  getInstallOrderAttachment(props.row, "brandQrcode");
                }
              }
            },
            "查看"
          );
        }
      },
      { name: "售后联系电话", minWidth: 200, key: "phoneNumber" },

      { name: "最后更新人", width: 120, key: "lastUpdator" },
      {
        name: "最后更新时间",
        width: 200,
        key: "lastUpdateDt",
        type: "date"
      },

      {
        name: "状态",
        width: 100,
        key: "status",
        template: (h, props) => {
          return h("span", {}, translateStatus(props.row.status));
        }
      }
    ];
    const loading = ref(false);
    let installTimes = ref([]);
    let evaluateTimes = ref([]);
    let createTimes = ref([]);
    let fileUrlLists = ref([]);
    let fileViewDialogVisible = ref(false);
    let isMarket = ref(false);
    let receiveRange = ref("");
    const router = useRouter();
    const route = useRoute();
    const userSelect = ref(null);
    let contentForm = ref(null);
    const handleType = ref("add");
    let dialogFormVisible = ref(false);
    let form = ref({
      brand: "",
      brandName: "",
      category: "",
      type: "",
      brandPictureList: [],
      brandQrcodeList: [],
      phoneNumber: ""
    });
    let installOrderId = ref("");
    let stashDialogVisible = ref(false);
    let rules = ref({
      brandName: [
        { required: true, message: "请填写品牌名称", trigger: "blur" }
      ],
      brand: [{ required: true, message: "请填写品牌编码", trigger: "blur" }],
      type: [{ required: true, message: "请填写类型", trigger: "blur" }],
      category: [{ required: true, message: "请选择品类", trigger: "blur" }],
      brandPictureList: [
        { required: true, message: "请上传品牌图片", trigger: "blur" }
      ],
      brandQrcodeList: [
        { required: true, message: "请上传品牌公众号二维码", trigger: "blur" }
      ],
      phoneNumber: [
        { required: true, message: "请填写售后联系电话", trigger: "blur" }
      ]
    });
    const showBack = computed(() => {
      return route.query.showBack;
    });
    const search = () => {
      loading.value = true;
      consumerSalesService
        .productBrand(marketParams.value)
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
    const getInstallOrderAttachment = (row, type) => {
      fileUrlLists.value = [{ url: "" }];
      fileUrlLists.value[0].url = row[type];
      fileViewDialogVisible.value = true;
    };
    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "EFFECTIVE":
          text = "有效";
          break;
        case "CANCELLED":
          text = "已作废";
          break;
        default:
          break;
      }
      return text;
    };
    const translateType = value => {
      let text = "";
      switch (value) {
        case "GROUP":
          text = "集团内部品牌";
          break;
        case "OUTER":
          text = "外部合作品牌";
          break;
        default:
          break;
      }
      return text;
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
    const gotoEvaluateInstall = row => {
      router.push({
        name: "evaluateInstall",
        query: { id: row.id }
      });
    };

    const selectedExpectTime = val => {
      if (val !== null && createTimes.value[1]) {
        createTimes.value[1] = createTimes.value[1] + 86399999;
      }
    };

    // 判断是集团端/还是经销商端
    const judgementServerType = () => {
      user.attributes.departmentType === "oppein"
        ? (serverType.value = "group")
        : (serverType.value = "agent");
    };
    const openStashDialog = row => {
      installOrderId.value = row.id;
      stashDialogVisible.value = true;
    };
    const openUserSelect = () => {
      userSelect.value.showDialog();
    };
    const cancelled = row => {
      MessageBox.confirm("作废后不可恢复，确认作废该条记录?", "系统提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        loading.value = true;
        consumerSalesService
          .productBrandCancelled({ id: row.id })
          .then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success("操作成功");
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };
    const addBrand = () => {
      handleType.value = "add";
      for (var key in form.value) {
        form.value[key] = "";
      }
      if (form.value.id) {
        delete form.value.id;
      }
      dialogFormVisible.value = true;
    };
    const editBrand = row => {
      handleType.value = "edit";
      for (var key in form.value) {
        form.value[key] = row[key];
      }
      form.value.brandQrcodeList = [{ url: "" }];
      form.value.brandPictureList = [{ url: "" }];
      form.value.brandQrcodeList[0].url = row.brandQrcode;
      form.value.brandPictureList[0].url = row.brandPicture;
      form.value.id = row.id;
      dialogFormVisible.value = true;
    };
    const save = () => {
      contentForm.value.validate(valid => {
        if (valid) {
          let params = JSON.parse(JSON.stringify(form.value));
          params.brandQrcode = form.value.brandQrcodeList[0].url;
          params.brandPicture = form.value.brandPictureList[0].url;
          delete params.brandPictureList;
          delete params.brandQrcodeList;
          let url =
            handleType.value === "add"
              ? ["productBrandCreate"]
              : ["productBrandUpdate"];
          consumerSalesService[url](params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success("操作成功");
              }
            })
            .finally(() => {
              dialogFormVisible.value = false;
              search();
            });
        }
      });
    };
    search();

    return {
      router,
      marketParams,
      loading,
      showBack,
      search,
      tableHeader,
      tableData,
      total,
      translateStatus,
      installTimes,
      evaluateTimes,
      getInstallOrderAttachment,
      fileUrlLists,
      fileViewDialogVisible,
      createTimes,
      selectedExpectTime,
      serverType,
      judgementServerType,
      isMarket,
      receiveRange,
      installOrderId,
      stashDialogVisible,
      openUserSelect,
      userSelect,
      translateCategory,
      translateType,
      cancelled,
      rules,
      contentForm,
      dialogFormVisible,
      form,
      handleType,
      editBrand,
      addBrand,
      save
    };
  }
});
</script>
<style lang="scss" scoped>
.market-list {
  padding: 15px;
  .search-container {
    margin-bottom: 12px;
    .el-row .el-col {
      margin-bottom: 5px;
    }
  }
  .pagination {
    text-align: right;
  }
}
.title {
  font-size: 14px;
}
.timeLabel {
  display: inline-block;
  width: 68px;
}
.installTimeLabel {
  width: 95px;
}
.evaluateTimes,
.createTimes {
  width: calc(100% - 68px);
}
.installTimes {
  width: calc(100% - 95px);
}
.isAll {
  margin: auto 10px;
}
.switchText {
  display: inline-block;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  vertical-align: middle;
}
.myMarket {
  cursor: pointer;
  text-decoration: underline;
}
.market-list {
  .search-container {
    margin-bottom: 12px;
  }
  .pagination {
    text-align: right;
  }
}
.activeText {
  color: var(--primary-color);
}
::v-deep {
  .generalSelect {
    position: absolute;
    right: 0;
  }
  .generalSelect > .el-select {
    visibility: hidden;
  }
  .handleCol {
    > div {
      top: 1.5px;
      .el-dropdown {
        right: -12px !important;
      }
    }
  }
}
</style>
