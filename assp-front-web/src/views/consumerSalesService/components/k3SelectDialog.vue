<!-- K3账户弹窗 -->
<template>
  <div>
    <el-input
      :style="{width: width}"
      type="text"
      v-model="k3AccountName"
      placeholder="请选择"
      :readonly="true"
    >
      <el-button
        :disabled="isDisabled"
        slot="append"
        size="mini"
        type="primary"
        @click="openDialog"
      >
        选择
      </el-button>
    </el-input>
    <el-dialog title="请选择K3账户" :visible.sync="visiable" destroy-on-close>
      <div
        class="keywordBox"
        v-if="serverType === 'group' && !detailData.orgId"
      >
        <el-input
          placeholder="输入商场名称、组织编码"
          v-model="keyWords"
          clearable
        >
          <el-button
            slot="append"
            icon="el-icon-search"
            @click="search('keyWords')"
          ></el-button>
        </el-input>
      </div>
      <div class="list-container">
        <op-table
          ref="k3table"
          :data="tableData"
          :maxHeight="400"
          :height="400"
          :loading="loading"
          table-id="k3List"
          :header="tableHeader"
          highlight-current-row
        >
          <el-table-column label="" width="35">
            <template slot-scope="scope">
              <el-radio class="radio" v-model="selected" :label="scope.row"
                >&nbsp;</el-radio
              >
            </template>
          </el-table-column>
          <op-column
            v-for="column in tableHeader"
            :header-tooltip="column.headerTooltip"
            :key="column.key"
            :type="column.type"
            :width="column.width"
            :template="column.template"
            :min-width="column.minWidth"
            :label="column.name"
            :prop="column.key"
            :fixed="column.fixed"
            :hidden="column.hidden"
          >
          </op-column>
        </op-table>
        <el-pagination
          v-if="serverType === 'group' && !detailData.orgId"
          @size-change="search('pageSize')"
          @current-change="search('pageNo')"
          :current-page.sync="pageNo"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="visiable = false">取 消</el-button>
        <el-button type="primary" @click="handleSelect">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import UC from "@/api/uc";
import { Message } from "element-ui";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";

export default defineComponent({
  props: {
    detailData: {
      type: Object,
      default: () => {}
    },
    currentK3: {
      type: String,
      default: ""
    },
    width: {
      type: String,
      default: "300px"
    },
    isDisabled: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const route = useRoute();
    const serverType = route.query.serverType;
    const visiable = ref(false);
    const k3AccountName = ref("");
    const keyWords = ref("");
    const pageNo = ref(1);
    const pageSize = ref(10);
    const total = ref(0);
    const k3table = ref(null);
    const tableData = ref([]);
    const tableHeader = [
      { name: "K3账户名称", key: "orgK3Name" },
      { name: "K3编码", key: "orgK3Code" },
      { name: "所属事业部", key: "orgBelongMarketClassifyName" }
    ];
    const loading = ref(false);
    const selected = ref("");
    watch(
      () => props.currentK3,
      (newVal, oldVal) => {
        k3AccountName.value = newVal
      }, {
        deep: true, immediate: true
      }
    );

    const openDialog = () => {
      visiable.value = true;
      search();
    };
    const handleSelect = () => {
      k3AccountName.value = selected.value.orgK3Name;
      emit("getK3Data", selected.value);
      visiable.value = false;
    };
    const search = type => {
      loading.value = true;
      let ajaxName = "";
      let ajaxUrl = "";
      let ajaxParams = {};
      let dataName = "";
      if (["keyWords", "pageSize"].includes(type)) {
        pageNo.value = 1;
      }
      if (serverType === "group" && !props.detailData.orgId) {
        ajaxName = UC;
        ajaxUrl = "selectOrgRightPageListByCon";
        ajaxParams.searchStr = keyWords.value;
        ajaxParams.pageNo = pageNo.value;
        ajaxParams.pageSize = pageSize.value;
        ajaxParams.orgForbiddenStatusList = [0];
        dataName = "records";
        if (!ajaxParams.searchStr) {
          loading.value = false;
          return;
        }
      } else {
        let userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
        ajaxName = consumerSalesService;
        ajaxUrl = "getK3List";
        ajaxParams.orgId = props.detailData.orgId || userInfo.attributes.orgId;
        dataName = "data";
      }
      ajaxName[ajaxUrl](ajaxParams)
        .then(res => {
          if (res.status) {
            tableData.value = res.data[dataName];
            total.value = res.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    return {
      visiable,
      serverType,
      k3AccountName,
      keyWords,
      pageNo,
      pageSize,
      total,
      k3table,
      tableHeader,
      tableData,
      loading,
      selected,
      openDialog,
      handleSelect,
      search
    };
  }
});
</script>

<style lang="scss" scoped>
.keywordBox {
  padding-bottom: 10px;
}
.pagination {
  text-align: right;
  padding-top: 5px;
}
</style>
