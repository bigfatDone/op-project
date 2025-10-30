<template>
  <div class="acticity-list">
    <template v-if="!isMtds">
      <el-row :gutter="10">
        <el-col :span="5">
          <el-select
            clearable
            style="width: 100%;"
            class="searchSelect"
            v-model="params.marketManageRightForbiddenStatus"
            placeholder="请选择经营权状态"
          >
            <el-option label="正常" value="0"> </el-option>
            <el-option label="拟淘汰" value="1"> </el-option>
            <el-option label="淘汰" value="2"> </el-option>
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-select
            clearable
            style="width: 100%;"
            class="searchSelect"
            v-model="params.shopClosed"
            placeholder="请选择店面状态"
          >
            <el-option label="正常" value="0"> </el-option>
            <el-option label="关闭" value="1"> </el-option>
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-select
            clearable
            style="width: 100%;"
            class="searchSelect"
            v-model="params.shopType"
            placeholder="请选择店面类型"
          >
            <el-option
              v-for="item in ROOT_ASSP_new_shop_type"
              :key="item.id"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-select
            clearable
            style="width: 100%;"
            class="searchSelect"
            v-model="params.shopChannelCode"
            placeholder="请选择店面渠道"
          >
            <el-option
              v-for="item in ROOT_ASSP_shop_channel"
              :key="item.id"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            clearable
            style="width: 100%;"
            class="searchSelect"
            v-model="params.shopChannelTypeCode"
            placeholder="请选择渠道类型"
          >
            <el-option
              v-for="item in ROOT_ASSP_channels_type"
              :key="item.id"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-col>
      </el-row>
      <el-row :gutter="10" style="margin-top: 1em;">
        <el-col :span="5">
          <marketLinSelect
            :multiple="true"
            style="width:100%;"
            :params.sync="params.lineIdList"
            classify="OP-YG0"
          ></marketLinSelect>
        </el-col>
        <el-col :span="8">
          <el-input
            v-model="params.searchOrgStr"
            class="searchInput"
            style="width:100%;"
            clearable
            placeholder="输入商场编码/名称/简称关键字进行查询"
          >
          </el-input>
        </el-col>
        <el-col :span="8">
          <el-input
            v-model="params.searchStr"
            class="searchInput"
            style="width:100%;"
            clearable
            placeholder="输入店面编码/名称关键字进行查询"
          ></el-input>
        </el-col>
        <el-col :span="3" class="btn-area">
          <el-button type="primary" @click="getLists">搜索</el-button>
          <el-button type="primary" @click="exportData('shopInfo')"
            >导出店面</el-button
          >
        </el-col>
      </el-row>
      <el-row :gutter="10" class="btn-area">
        <el-col :span="24">
          <el-button type="primary" @click="exportData('changeRecord')"
            >导出整改</el-button
          >
          <el-button type="primary" @click="exportData('sampleInfo')"
            >导出样品</el-button
          >
        </el-col>
      </el-row>
    </template>
    <template v-else>
      <div class="btn-area">
        <el-button icon="el-icon-refresh" @click="getLists"></el-button>
        <el-button class="mtdsExport" type="primary" @click="exportData('mtds')"
          >导出</el-button
        >
      </div>
    </template>

    <div>
      <!-- assp店面信息列表 -->
      <op-table v-if="!isMtds" :data="tableData.data" :loading="loading">
        <op-column prop="orgSimpleName" label="商场简称" min-width="200">
        </op-column>
        <op-column prop="orgNo" label="组织编码" width="120"> </op-column>
        <op-column
          prop="belongSalesType"
          label="经销商类型（衣柜）"
          width="160"
        >
        </op-column>
        <op-column prop="orgStatus" label="商场状态" width="120"> </op-column>
        <op-column label="经营权状态" width="120">
          <template slot-scope="scope">
            <span>{{
              translateStatus(scope.row.marketManageRightForbiddenStatus)
            }}</span>
          </template>
        </op-column>
        <op-column prop="belongSalesName" label="所属经销部" width="160">
        </op-column>
        <op-column prop="orgLevel" label="市场级别" width="100"> </op-column>
        <op-column prop="lineLevel" label="线别" width="100"> </op-column>
        <op-column prop="shopNo" label="店面编码" width="100"></op-column>
        <op-column prop="shopName" label="店面名称" width="140"></op-column>
        <op-column prop="shopStatus" label="店面状态" width="100"></op-column>
        <op-column prop="shopTypeDesc" label="店面类型" width="120"></op-column>
        <op-column
          prop="shopChannelDesc"
          label="店面渠道"
          width="120"
        ></op-column>
        <op-column
          prop="shopChannelTypeDesc"
          label="渠道类型"
          width="120"
        ></op-column>
        <op-column fixed="right" label="操作" width="140">
          <template slot-scope="scope">
            <el-button
              type="text"
              v-if="!isMtds"
              @click="toShopSampleDetail(scope.row.shopId, 1)"
              >查看
            </el-button>
            <el-button
              type="text"
              @click="toShopSampleDetail(scope.row.shopId, 2)"
              v-if="hasPermission('shopInfo_edit')"
              >编辑</el-button
            >
          </template>
        </op-column>
      </op-table>
      <!-- Mtds店面信息列表 -->
      <op-table v-else :data="tableData.data" :loading="loading">
        <op-column
          v-for="list in mtdsTablAttr"
          :key="list.prop"
          :label="list.label"
          :prop="list.prop"
          :width="list.width"
        >
        </op-column>
        <op-column fixed="right" label="操作" width="140">
          <template slot-scope="scope">
            <el-button
              type="text"
              @click="toShopSampleDetail(scope.row.shopId, 2)"
              v-if="hasPermission('shopInfo_edit', 'MTDS')"
              >编辑</el-button
            >
            <el-button
              type="text"
              v-if="isMtds"
              @click="toShopSampleDetail(scope.row.shopId, 1)"
              >查看
            </el-button>
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="getLists()"
        @current-change="getLists()"
        :current-page.sync="params.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="params.pageSize"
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
  reactive,
  ref,
  onMounted
} from "vue-demi";
import yiguiShopSample from "@/api/yiguiShopSample.js";
import Permission from "@/views/yiguiShopSample/hooks/permission";
const { hasPermission } = Permission.computed;
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import marketLinSelect from "./components/marketLinSelect";
import { useRouter } from "@/hooks/useVueApi";

export default defineComponent({
  components: { marketLinSelect },
  setup() {
    const router = useRouter();
    let tableData = reactive({ data: [] });
    let mtdsTablAttr = [
      {
        label: "店面名称",
        prop: "shopName",
        width: 120
      },
      {
        label: "店面编码",
        prop: "shopNo",
        width: 140
      },
      {
        label: "市场级别",
        prop: "orgLevel",
        width: 100
      },
      {
        label: "线别",
        prop: "lineLevel",
        width: 100
      },
      {
        label: "店面类型",
        prop: "shopTypeDesc",
        width: 120
      },
      {
        label: "店面位置类型",
        prop: "shopLocationDesc",
        type: "assp",
        width: 120
      },
      {
        label: "店面地址",
        prop: "shopLocation",
        width: 120
      },
      {
        label: "卖场名称",
        prop: "marketName",
        type: "assp",
        width: 120
      },
      {
        label: "卖场类型",
        prop: "marketType",
        type: "assp",
        width: 120
      },
      {
        label: "店长",
        prop: "shopKeeper",
        type: "assp",
        width: 120
      },
      {
        label: "店长手机号码",
        prop: "keeperTel",
        type: "assp",
        width: 120
      },
      {
        label: "店面楼层数",
        prop: "floorNum",
        type: "assp",
        width: 120
      },
      {
        label: "一楼面积m²",
        prop: "oneArea",
        width: 120
      },
      {
        label: "二楼面积m²",
        prop: "twoArea",
        width: 120
      },
      {
        label: "三楼及以上面积m²",
        prop: "moreArea",
        width: 150
      },
      {
        label: "总面积m²",
        prop: "totalArea",
        width: 120
      },
      {
        label: "集成家居面积m²",
        prop: "wardrobeArea",
        width: 150
      },
      {
        label: "橱柜面积m²",
        prop: "cupboardArea",
        width: 120
      },
      {
        label: "木门面积m²",
        prop: "doorsArea",
        width: 120
      },
      {
        label: "家配专区面积m²",
        prop: "homeAccessoryArea",
        width: 150
      }
    ];
    let isMtds = ref(false);
    let params = reactive({
      shopType: "",
      shopStatus: "",
      shopIsPhysicalShop: 1,
      shopBelongMarketClassifyList: ["OP-YG0"],
      shopClosed: null,
      pageNo: 1,
      searchOrgStr: "",
      searchStr: "",
      pageSize: 20,
      lineIdList: [],
      shopChannelCode: "",
      shopChannelTypeCode: ""
    });
    let loading = ref(false);
    let total = ref(0);

    const getLists = () => {
      loading.value = true;
      yiguiShopSample.shopInfoList(params).then(res => {
        if (res.status === 200 && res.data.status) {
          loading.value = false;
          tableData.data = res.data.data.rows;
          total.value = res.data.data.total;
          loading.value = false;
        }
      });
    };
    // 获取店面渠道，渠道类型
    const {
      ROOT_ASSP_shop_channel,
      ROOT_ASSP_channels_type,
      ROOT_ASSP_new_shop_type,
      getDictData
    } = useDictData(["ROOT_ASSP_shop_channel", "ROOT_ASSP_channels_type", "ROOT_ASSP_new_shop_type"]);

    const translateStatus = status => {
      switch (status) {
        case 0:
          return "正常";
        case 1:
          return "拟淘汰";
        case 2:
          return "淘汰";
      }
    };
    // const setHeaderBg = (row, col) => {
    //   let arr = [
    //     "卖场名称",
    //     "卖场类型",
    //     "店长",
    //     "店长手机号码",
    //     "店面楼层数",
    //     "店面类型",
    //     "店面位置类型"
    //   ];
    //   if (arr.some(val => val == row.column.label)) {
    //     return "headAsspAttr";
    //   }
    // };
    const toShopSampleDetail = (shopId, dialogType) => {
      const _query = {
        shopId,
        dialogType
      };
      // FIXME: 这里临时这么做，其实不太合理，后面要用一个明确的mtds判断，尽量不用从外面传进去
      if (isMtds.value) {
        _query.isMtds = isMtds.value;
      }
      router.push({
        path: "/shopSampleDetail/view",
        query: _query
      });
    };
    //导出
    const exportData = type => {
      let url = "";
      let excelName = "";
      if (type === "shopInfo") {
        url = yiguiShopSample.excelExport(params);
        excelName = "店面信息";
      } else if (type === "changeRecord") {
        url = yiguiShopSample.changeExcelExport(params);
        excelName = "整改记录";
      } else if (type === "mtds") {
        url = yiguiShopSample.mtdsExport(params);
        excelName = "衣柜店面信息";
      } else if (type === "sampleInfo") {
        url = yiguiShopSample.sampleExport(params);
        excelName = "样品信息";
      }
      url
        .then(res => {
          if (res.status === 200) {
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, excelName + ".xlsx");
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = excelName + ".xlsx";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
            loading.value = false;
          }
        })
        .catch(error => {
          console.error(error);
        });
    };
    onMounted(() => {
      if (window.location.search.includes("Mtds")) {
        isMtds.value = true;
      } else {
        isMtds.value = false;
      }
      getLists();
    });

    getDictData();
    return {
      tableData,
      mtdsTablAttr,
      isMtds,
      params,
      loading,
      ROOT_ASSP_shop_channel,
      ROOT_ASSP_channels_type,
      ROOT_ASSP_new_shop_type,
      total,
      hasPermission,
      getLists,
      translateStatus,
      // setHeaderBg,
      toShopSampleDetail,
      exportData
    };
  }
});
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 30px;
  margin-bottom: 30px;
}
.btn-area {
  text-align: right;
  margin-bottom: 1em;
}

::v-deep {
  .el-table .headAsspAttr {
    background: #fdebd3;
  }

  .el-pagination {
    text-align: right;
  }
}
</style>
