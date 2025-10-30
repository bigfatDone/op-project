<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.name"
            placeholder="服务商名称关键字模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="search()">搜索</el-button>
          <el-button
            type="primary"
            @click="addServicer"
            v-if="hasPermission('serviceProviderFile-add-button', 'ASSP_CS')"
            >+添加</el-button
          >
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
          width="150"
          label-class-name="handleCol"
        >
          <template slot-scope="scope">
            <el-button
              type="text"
              @click="editServicer(scope.row)"
              v-if="hasPermission('serviceProviderFile-edit-button', 'ASSP_CS')"
              >编辑
            </el-button>
            <el-button
              :disabled="scope.row.status === 'CANCELLED'"
              type="text"
              @click="cancelled(scope.row)"
              v-if="
                hasPermission('serviceProviderFile-remove-button', 'ASSP_CS')
              "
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
    <el-dialog
      :title="editItem ? '编辑服务商' : '添加服务商'"
      :visible.sync="dialogFormVisible"
    >
      <el-form :model="form" ref="contentForm" :rules="rules">
        <el-form-item label="服务商名称" label-width="150px" prop="name">
          <el-input
            v-model="form.name"
            autocomplete="off"
            maxlength="20"
            show-word-limit
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item label="服务商编码" label-width="150px" prop="code">
          <el-input
            v-model="form.code"
            autocomplete="off"
            maxlength="20"
            show-word-limit
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item
          label="服务商组织编码"
          label-width="150px"
          prop="groupCode"
        >
          <el-input
            placeholder="对应产品库"
            v-model="form.groupCode"
            autocomplete="off"
            maxlength="20"
            show-word-limit
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item
          label="服务品类"
          label-width="150px"
          prop="otherCategoryList"
        >
          <el-select
            v-model="form.otherCategoryList"
            placeholder="请选择服务品类"
            multiple
            style="width: 100%;"
          >
            <el-option
              v-for="(item, index) in allCategoryList"
              :key="index"
              :label="item.value"
              :value="item.key"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="服务商地址" label-width="150px" prop="address">
          <el-input
            v-model="form.address"
            autocomplete="off"
            maxlength="50"
            show-word-limit
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item label="欧派业务负责人" label-width="150px" required>
          <op-user-selector
            v-model="form.contactPerson"
            :append-to-body="true"
            checked-status-key="id"
            single
            :config="{
              name: 'form.contactPerson',
              account: 'form.contactPersonAccount',
              id: 'form.contactPersonId'
            }"
            @onConfirm="onConfirmPerson"
          />
        </el-form-item>
        <el-form-item label="对经销商价格表:" label-width="150px">
          <div style="color: #aaa;">
            只支持上传一个pdf格式的文件，不能超过50M。
          </div>
          <op-file-upload
            key="uploadfile"
            appCode="ASSP"
            accept="pdf"
            subAppCode="ASSPPC001"
            sysPlatForm="ASSP"
            businessType="Public"
            :multiple="true"
            v-model="priceFileList"
            :maxLength="1"
            :maxSize="50"
            size="small"
          ></op-file-upload>
        </el-form-item>
        <el-form-item
          label="服务类型"
          label-width="150px"
          prop="serviceTypeList"
        >
          <el-select
            v-model="form.serviceTypeList"
            placeholder="请选择服务类型"
            multiple
            style="width: 100%;"
          >
            <el-option
              v-for="(item, index) in allServiceTypeList"
              :key="index"
              :label="item.value"
              :value="item.key"
            ></el-option>
          </el-select>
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
import { defineComponent, ref } from "@vue/composition-api";
import collaborative from "@/api/collaborative";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission";
import {
  otherCategorys,
  allServiceTypes
} from "./installService/composables/dictionary";

export default defineComponent({
  name: "serviceProviderFile",
  mixins: [Permission],
  setup(props) {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const allCategoryList = otherCategorys;
    const allServiceTypeList = allServiceTypes;
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      name: ""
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
        name: "服务商名称",
        width: 260,
        key: "name"
      },
      { name: "服务商组织编码(若有)", width: 150, key: "groupCode" },
      { name: "服务商编码", key: "code" },
      {
        name: "服务品类",
        width: 180,
        key: "otherCategorieNameList",
        template: (h, props) => {
          return props.row.otherCategorieNameList
            ? props.row.otherCategorieNameList.join(",")
            : "";
        }
      },
      {
        name: "服务类型",
        width: 200,
        key: "serviceTypeNameList",
        template: (h, props) => {
          return props.row.serviceTypeNameList
            ? props.row.serviceTypeNameList.join(",")
            : "";
        }
      },
      {
        name: "对经销商价格表",
        width: 150,
        key: "priceFileList",
        template: (h, props) => {
          const priceFileList = props.row.priceFileList;
          if (!priceFileList || !priceFileList.length) return "";
          return h(
            "el-button",
            {
              props: {
                type: "text",
                size: "small"
              },
              on: {
                click: () => {
                  getInstallOrderAttachment(props.row.priceFileList);
                }
              }
            },
            "查看"
          );
        }
      },
      { name: "服务商地址", width: 300, key: "address" },
      { name: "欧派业务负责人", width: 150, key: "contactPerson" },
      {
        name: "状态",
        minWidth: 50,
        key: "status",
        template: (h, props) => {
          return props.row.status ? translateStatus[props.row.status] : "";
        }
      }
    ];
    const loading = ref(false);
    let installTimes = ref([]);
    let createTimes = ref([]);
    let contentForm = ref(null);
    let dialogFormVisible = ref(false);
    const router = useRouter();
    const route = useRoute();
    const editItem = ref(null);
    const form = ref({
      address: "",
      otherCategoryList: [],
      contactPerson: "",
      contactPersonAccount: "",
      contactPersonId: "",
      code: "",
      name: "",
      groupCode: "",
      serviceTypeList: []
    });
    const priceFileList = ref([]);
    let installOrderId = ref("");
    let rules = ref({
      name: [{ required: true, message: "请填写供应商名称", trigger: "blur" }],
      code: [{ required: true, message: "请填写供应商编码", trigger: "blur" }],
      groupCode: [
        { required: true, message: "请填写服务商组织编码", trigger: "blur" }
      ],
      address: [
        { required: true, message: "请填写服务商地址", trigger: "blur" }
      ],
      otherCategoryList: [
        { required: true, message: "请选择服务品类", trigger: "blur" }
      ]
    });
    const search = () => {
      loading.value = true;
      collaborative
        .managerPage(marketParams.value)
        .then(res => {
          if (res.status && res.data.status) {
            tableData.value = res.data.data.records;
            total.value = res.data.data.pages;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const getInstallOrderAttachment = priceFileList => {
      window.open(
        "https://fileview.oppein.com/onlinePreview?url=" +
          Base64.encode(`${window.context.fileViewPath}${priceFileList[0].ossKey}`)
      );
    };
    const translateStatus = {
      EFFECTIVE: "有效",
      CANCELLED: "已作废"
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
      text = value
        .replace("CDBH", "百货电器")
        .replace("ZNMT", "智能马桶")
        .replace("WYBZP", "卫浴标准品")
        .replace("ZNJJYZM", "智能家居与照明");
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

    const addServicer = () => {
      editItem.value = null;
      for (var key in form.value) {
        form.value[key] = "";
      }
      ["otherCategoryList", "serviceTypeList"].forEach(key => {
        form.value[key] = [];
      });
      priceFileList.value = [];
      dialogFormVisible.value = true;
    };
    const editServicer = row => {
      editItem.value = row;
      for (var key in form.value) {
        form.value[key] = row[key];
      }
      priceFileList.value = row.priceFileList;
      dialogFormVisible.value = true;
    };

    // 判断是集团端/还是经销商端
    const judgementServerType = () => {
      user.attributes.departmentType === "oppein"
        ? (serverType.value = "group")
        : (serverType.value = "agent");
    };

    const cancelled = row => {
      MessageBox.confirm("作废后不可恢复，确认作废该条记录?", "系统提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        loading.value = true;
        collaborative
          .managerUpdate({ id: row.id, status: "CANCELLED" })
          .then(res => {
            if (res.status && res.data.status) {
              Message.success("操作成功");
              search();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };
    const save = () => {
      contentForm.value.validate(valid => {
        if (valid) {
          if (!form.value.contactPerson) {
            Message.error("请选择欧派业务负责人");
            return;
          }
          loading.value = true;
          let url = "managerCreate";
          let ajaxParams = Object.assign({}, form.value);
          if (editItem.value) {
            ajaxParams.id = editItem.value.id;
            url = "managerUpdate";
          }
          if (priceFileList.value.length) {
            if (priceFileList.value[0].id) {
              ajaxParams.priceFileList = priceFileList.value;
            } else {
              const file = priceFileList.value[0];
              let prefixUrl = "";
              if (file.fullPath && file.ossKey) {
                prefixUrl = file.fullPath.replace(file.ossKey, "");
              } else {
                prefixUrl = window.context.fileViewPath;
              }
              ajaxParams.priceFileList = [
                {
                  ossKey: file.ossKey,
                  prefixUrl: prefixUrl,
                  attachmentType: "PDF",
                  attachmentFormat: file.suffix,
                  attachmentName: file.filename,
                  uid: file.uid,
                  status: file.status
                }
              ];
            }
          }
          collaborative[url](ajaxParams)
            .then(res => {
              if (res.status && res.data.status) {
                Message.success("操作成功");
                dialogFormVisible.value = false;
                search();
              }
            })
            .finally(() => {
              loading.value = false;
            });
        }
      });
    };
    search();
    const onConfirmPerson = user => {
      console.log(user);
      if (user && user.length) {
        form.value.contactPerson = user[0].name;
        form.value.contactPersonAccount = user[0].account;
        form.value.contactPersonId = user[0].id;
      }
    };

    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      installTimes,
      getInstallOrderAttachment,
      createTimes,
      selectedExpectTime,
      addServicer,
      serverType,
      judgementServerType,
      installOrderId,
      editItem,
      translateCategory,
      translateType,
      cancelled,
      dialogFormVisible,
      form,
      rules,
      save,
      allCategoryList,
      allServiceTypeList,
      priceFileList,
      onConfirmPerson,
      contentForm,
      editServicer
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
