<template>
  <div
    v-loading.fullscreen.lock="fullscreenLoading"
    class="eleParameterLibrary"
  >
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item label="所属事业部">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :updateClassify="updateClassify"
            />
          </el-form-item>
          <el-form-item label="模板类型">
            <el-select v-model="formParams.type" placeholder="全部" clearable>
              <el-option
                v-for="item in templateTypeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 300px"
              v-model="formParams.keyword"
              placeholder="请输入参数库ID/参数库名称关键字"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button
              v-if="hasPermission('createEleParameterLibraryManage')"
              type="primary"
              icon="el-icon-plus"
              @click="createEleParameterLibrary()"
              >创建参数库</el-button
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
          <op-column fixed="right" label="操作" width="150">
            <template slot-scope="scope">
              <el-button
                v-if="hasPermission('editEleParameterLibraryManage')"
                type="text"
                @click="
                  editEleParameterLibrary(
                    scope.row,
                    'createEleParameterLibrary'
                  )
                "
                >编辑</el-button
              >
              <el-button
                v-if="hasPermission('viewEleParameterLibraryManage')"
                type="text"
                @click="
                  editEleParameterLibrary(scope.row, 'viewEleParameterLibrary')
                "
                >查看</el-button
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
import { defineComponent, ref, getCurrentInstance, computed } from "vue-demi";
import projectMixins from "../mixins/index";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import electronicSignature from "@/api/electronicSignature";
import moment from "moment";
import Permission from "@/mixins/permission";
import classifySelector from "@/views/electronicSignature/components/classifySelector";

export default defineComponent({
  name: "eleParameterLibrary",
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
    const vm = getCurrentInstance();
    const router = useRouter();
    const route = useRoute();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const fullscreenLoading = ref(false);
    const formParams = ref({
      belongMarketClassify: "",
      keyword: "",
      type: "",
      pageNo: 1,
      pageSize: 20,
      orderDescs: [
        {
          col: "last_update_dt",
          desc: true
        }
      ]
    });
    const tableData = ref([]);
    const total = ref(0);
    const tableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "参数库ID", key: "id" },
      { name: "所属事业线", key: "belongMarketClassifyName" },
      {
        name: "参数库类型",
        key: "type"
      },
      { name: "更新时间", key: "lastUpdateDt" },
      { name: "更新人", key: "lastUpdator" },
      { name: "创建时间", key: "createDt" },
      { name: "创建人", key: "creator" }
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
      let ajaxFn = "getInfoTemalateLibList";
      electronicSignature[ajaxFn](formParams.value)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              if (item.createDt) {
                item.createDt = moment(item.createDt).format(
                  "YYYY-MM-DD HH:mm:ss"
                );
              }
              if (item.lastUpdateDt) {
                item.lastUpdateDt = moment(item.lastUpdateDt).format(
                  "YYYY-MM-DD HH:mm:ss"
                );
              }
              item.type = vm.proxy.getListName(
                vm.proxy.templateTypeList,
                item.type,
                "value",
                "label"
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
    const createEleParameterLibrary = () => {
      router.push({
        name: "createEleParameterLibrary"
      });
    };
    const editEleParameterLibrary = (row, routeName) => {
      router.push({
        name: routeName,
        query: {
          id: row.id
        }
      });
    };
    return {
      fullscreenLoading,
      formParams,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      changeClassify,
      updateClassify,
      searchList,
      createEleParameterLibrary,
      editEleParameterLibrary
    };
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (
        ["createEleParameterLibrary", "editEleParameterLibrary"].includes(
          from.name
        )
      ) {
        vm.searchList();
      }
    });
  }
});
</script>

<style lang="scss" scoped>
.eleParameterLibrary {
  .orangeColor {
    color: #f59a23;
  }
  .greenColor {
    color: #02830f;
  }
  .elTag {
    margin-right: 5px;
  }
}
</style>
