<template>
  <div class="app-container">
    <el-card shadow="never" style="margin-bottom: 10px">
      <el-form style="display: flex; gap: 10px; margin-bottom: 0" size="small" label-width="0px">
        <el-form-item label="" style="margin-bottom: 0">
          <classifySelector
              ref="djRelation"
              v-model="form.belongMarketClassify"
              :updateClassify="updateClassify"
            />
        </el-form-item>
        <el-form-item label="" style="margin-bottom: 0">
          <el-select
            v-model="form.formType"
            placeholder="请选择表单类型"
            @clear="search"
            @change="search"
          >
            <el-option
              v-for="(item, index) in formTypeList"
              :key="index"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="" style="margin-bottom: 0">
          <el-button type="primary" size="small" @click="search"
          >搜索</el-button
        >
        </el-form-item>
      </el-form>
    </el-card>
    <op-table :data="tableData">
      <op-column
        v-for="column in tableHeader"
        :key="column.prop"
        :type="column.type"
        :width="column.width"
        :label="column.label"
        :template="column.template"
        :tooltip-template="column.tooltipTemplate"
        :prop="column.prop"
        :fixed="column.fixed"
        :show-tooltip="column.showTooltip"
      >
      </op-column>
      <op-column label="操作" width="200" fixed="right">
        <template slot-scope="scope">
          <el-button type="text" @click="handleEdit(scope.row)" v-if="hasPermission('asspDicManageEdit')">编辑</el-button>
          <el-button type="text" @click="handleView(scope.row)" v-if="hasPermission('asspDicManageView')">查看</el-button>
        </template>
      </op-column>
    </op-table>
    <el-pagination
      :page-size="pageInfo.pageSize"
      :current-page="pageInfo.pageNo"
      :total="pageInfo.total"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      style="text-align: right; margin-top: 10px"
    />
  </div>
</template>
<script>

import classifySelector from "./components/classifySelector";
import moment from "moment";
import Permission from "@/mixins/permission.js";

export default {
  name: 'list',
  mixins: [Permission],
  components: {
    classifySelector,
  },
  data() {
    return {
      viewAuthority: true,
      tableData: [],
      formTypeList: [
        {
          label: '门店信息',
          value: 'shop_info',
        },
      ],
      form: {
        formType: 'shop_info',
        belongMarketClassify: '',
      },
      pageInfo: {
        pageNo: 1,
        pageSize: 20,
        total: 0,
      },
      loading: false,
      tableHeader: [
        {
          label: '所属事业部',
          prop: 'belongMarketClassifyName',
        },
        {
          label: '类型',
          prop: 'formTypeName',
        },
        {
          label: '更新时间',
          prop: 'updateDate',
          template: (h, props) => {
          return h(
            "span",
            props.row.updateDate &&
              moment(props.row.updateDate).format("YYYY-MM-DD HH:mm:ss")
          );
        }
        },
        {
          label: '更新人',
          prop: 'updateByName',
        },
        {
          label: '创建时间',
          prop: 'createDate',
          template: (h, props) => {
          return h(
            "span",
            props.row.createDate &&
              moment(props.row.createDate).format("YYYY-MM-DD HH:mm:ss")
          );
        }
        },
        {
          label: '创建人',
          prop: 'createByName',
        },
      ],
    }
  },
  watch: {
    "form.belongMarketClassify": {
      handler: function(val) {
        this.search();
      }
    }
  },
  methods: {
    updateClassify(marketClassify, userType, isDefaultShow) {
      if (!marketClassify.length) {
        this.viewAuthority = false;
        return;
      }
      // 非超管监听事业线会促发查询
      if (isDefaultShow) {
        this.search();
      }
    },
    handleSizeChange(size) {
      this.pageInfo.pageSize = size
      this.fetchData()
    },
    handleCurrentChange(page) {
      this.pageInfo.pageNo = page
      this.fetchData()
    },
    async fetchData() {
      this.loading = true
      this.$http.post(
        window.apiageway + `/ucenter/api/ucenter/shop/baseFormConfig/page`,
        {
          pageNo: this.pageInfo.pageNo,
          pageSize: this.pageInfo.pageSize,
          formType: this.form.formType,
          belongMarketClassify: this.form.belongMarketClassify,
        }
      )
        .then(res => {
          this.tableData = res.data.data.records
          this.pageInfo.total = res.data.data.total
        })
        .finally(() => (this.loading = false))
    },
    search() {
      this.pageInfo.pageNo = 1
      this.fetchData()
    },
    handleEdit(row) {
      this.$router.push({
        path: '/configDetail',
        query: { id: row.id,belongMarketClassify: row.belongMarketClassify,formType: row.formType, type: 'edit' }
      })
    },
    handleView(row) {
      this.$router.push({
        path: '/configDetail',
        query: { id: row.id,belongMarketClassify: row.belongMarketClassify,formType: row.formType, type: 'view' }
      })
    },
  },
}
</script>
