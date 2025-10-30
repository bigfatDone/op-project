<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item label="所属事业部">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :updateClassify="updateClassify"
              classifyType="infoManage"
            />
          </el-form-item>
          <el-form-item label="模板类型">
            <el-select
              v-model="formParams.tmpType"
              placeholder="全部"
              clearable
            >
              <el-option
                v-for="item in templateTypeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="formParams.tmpStatus"
              placeholder="全部"
              clearable
            >
              <el-option
                v-for="item in statusList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 300px"
              v-model="formParams.keyword"
              placeholder="请输入信息模板ID/信息模板名称关键字"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button
              v-if="hasPermission('infoTemplate_create')"
              type="primary"
              icon="el-icon-plus"
              @click="createInfoTemplate"
              >创建信息模板</el-button
            >
          </el-form-item>
        </el-form>
        <op-table :data="tableData">
          <op-column
            v-for="column in tableHeader"
            :key="column.key"
            :type="column.type"
            :width="column.width"
            :template="column.template"
            :min-width="column.minWidth"
            :label="column.name"
            :prop="column.key"
            :showTooltip="column.showTooltip"
          >
            <template slot-scope="scope">
              <span>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="140">
            <template slot-scope="scope">
              <el-button
                v-if="hasPermission('infoTemplate_edit')"
                type="text"
                @click="editInfoTemplate(scope.row)"
                >编辑</el-button
              >
              <el-button
                v-if="
                  ['已废弃', '草稿'].includes(scope.row.tmpStatus) &&
                    hasPermission('infoTemplate_delete')
                "
                type="text"
                @click="deleteInfoTemplate(scope.row)"
                >删除</el-button
              >
            </template>
          </op-column>
        </op-table>
      </el-main>
      <el-footer>
        <el-pagination
          @size-change="searchList()"
          @current-change="searchList()"
          :current-page.sync="formParams.pageNo"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="formParams.pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
      </el-footer>
    </el-container>
  </div>
</template>

<script>
import { defineComponent, ref, getCurrentInstance } from "vue-demi";
import classifySelector from "../components/classifySelector";
import projectMixins from "../mixins/index";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import Permission from "@/mixins/permission";
import { Message } from "element-ui";
import moment from "moment";

export default defineComponent({
  name: "infoTemplateConfig",
  mixins: [projectMixins, Permission],
  components: {
    classifySelector
  },
  watch: {
    "formParams.belongMarketClassify": {
      handler: function(val) {
        this.changeClassify();
      }
    }
  },
  setup(props) {
    const router = useRouter();
    const vm = getCurrentInstance();
    const fullscreenLoading = ref(false);
    const businessOnlineId = ref("");
    const formParams = ref({
      belongMarketClassify: "",
      tmpType: "",
      tmpStatus: "",
      keyword: "",
      pageNo: 1,
      pageSize: 20
    });
    const tableData = ref([]);
    const total = ref(0);
    const tableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "信息模板ID", key: "id" },
      { name: "信息模板名称", key: "name", showTooltip: true },
      { name: "所属事业部", key: "belongMarketClassifyName" },
      {
        name: "模板类型",
        key: "tmpType"
      },
      {
        name: "状态",
        key: "tmpStatus"
      },
      { name: "更新人", key: "lastUpdator" },
      { name: "更新时间", key: "lastUpdateDt" },
      { name: "创建人", key: "creator" },
      { name: "创建时间", key: "createDt" }
    ];
    const viewAuthority = ref(true);

    const changeClassify = () => {
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
        } else if (
          !["pageSize", "belongMarketClassify", "orderDescs"].includes(key)
        ) {
          formParams.value[key] = "";
        }
      }
      searchList();
    };
    const updateClassify = (marketClassify, userType, isDefaultShow) => {
      if (!marketClassify.length) {
        viewAuthority.value = false;
        return;
      }
      // 非超管监听事业线会促发查询
      if (isDefaultShow) {
        searchList();
      }
    };
    const searchList = () => {
      if (!viewAuthority.value) {
        return;
      }
      fullscreenLoading.value = true;
      infoFeedbackManage
        .getInfoTemalateConfigList(formParams.value)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              item.tmpType = projectMixins.data().infoTemplateConfigDic[
                item.tmpType
              ];
              item.tmpStatus = projectMixins.data().infoTemplateConfigDic[
                item.tmpStatus
              ];
              item.lastUpdateDt = moment(item.lastUpdateDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.createDt = moment(item.createDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
            });
            tableData.value = res.data.records;
            total.value = res.data.total;
          }
        })
        .finally(() => {
          fullscreenLoading.value = false;
        })
        .catch(() => {
          fullscreenLoading.value = false;
        });
    };
    const createInfoTemplate = () => {
      router.push({
        name: "createInfoTemplate"
      });
    };
    const editInfoTemplate = row => {
      router.push({
        name: "editInfoTemplate",
        query: {
          id: row.id
        }
      });
    };
    const deleteInfoTemplate = row => {
      vm.proxy
        .$confirm("确定删除该模板！", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          // 删除接口
          fullscreenLoading.value = true;
          infoFeedbackManage
            .deleteInfoTemalateConfig({ id: row.id })
            .then(res => {
              if (res.status) {
                Message.success("该模板已删除！");
                searchList();
              }
            })
            .finally(() => {
              fullscreenLoading.value = false;
            })
            .catch(() => {
              fullscreenLoading.value = false;
            });
        });
    };
    return {
      fullscreenLoading,
      businessOnlineId,
      formParams,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      changeClassify,
      updateClassify,
      searchList,
      createInfoTemplate,
      editInfoTemplate,
      deleteInfoTemplate
    };
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (["createInfoTemplate", "editInfoTemplate"].includes(from.name)) {
        vm.searchList();
      }
    });
  }
});
</script>

<style lang="scss" scoped></style>
