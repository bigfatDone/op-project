<template>
  <el-dialog
    width="80%"
    title="请选择经营区域"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
    v-loading.lock="loading"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="100px"
      ref="form"
      style="padding-right: 50px"
    >
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="所属事业部">
            <span>{{ form.belongMarketClassifyName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="行政区划">
            <op-region-select
              v-model="form.regexpRegionId"
              :type="4"
              :isShowCountry="true"
              :disabledLength="1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label-width="0px">
            <el-button
              size="small"
              icon="el-icon-delete"
              type="danger"
              @click="handleEmpty"
            >
              置空
            </el-button>
            <el-button
              style="margin-left: 15px"
              size="small"
              icon="el-icon-search"
              type="primary"
              @click="getList"
            >
              搜索
            </el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <op-table :data="tableData" :maxHeight="700">
      <op-column label="序号" width="50" type="index" />
      <op-column label="区域名称" prop="name" width="150" />
      <op-column label="区域" prop="regionStrName" width="150" />
      <op-column label="市场级别" prop="marketRankName" width="100" />
      <op-column label="事业线区域编码" prop="code" width="120" />
      <op-column label="所属事业线" prop="belongMarketClassifyName" width="160" />
      <op-column label="创建人" prop="createByName" width="160" />
      <op-column label="创建时间" prop="createDate" width="160">
        <template slot-scope="scope">
          {{ scope.row.createDate | dataFormat('YYYY-MM-DD HH:mm:ss') }}
        </template>
      </op-column>
      <op-column label="最后维护人" prop="updateByName" width="160" />
      <op-column label="最后维护时间" prop="updateDate" width="160">
        <template slot-scope="scope">
          {{ scope.row.updateDate | dataFormat('YYYY-MM-DD HH:mm:ss') }}
        </template>
      </op-column>
      <op-column label="操作" fixed="right">
        <template slot-scope="scope">
          <div
            style="color: #f39d47; cursor: pointer"
            @click="handleSelect(scope.row)"
          >
            选择
          </div>
        </template>
      </op-column>
    </op-table>
    <div class="pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pageParams.total"
      />
    </div>
  </el-dialog>
</template>

<script>
import UC from '@/api/uc';

export default {
  props: {
    id: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      dialogVisible: false,
      form: {
        belongMarketClassifyList: [],
        belongMarketClassifyName: '',
        regexpRegionId: ''
      },
      pageParams: {
        pageNo: 1,
        pageSize: 10,
        total: 0
      },
      tableData: [],
      loading: false
    };
  },
  methods: {
    handleSizeChange(val) {
      this.pageParams.pageSize = val;
      this.getList();
    },
    handleCurrentChange(val) {
      this.pageParams.pageNo = val;
      this.getList();
    },
    openDialog(data) {
      this.dialogVisible = true;
      if (data && data.regionInfo && data.regionInfo.belongMarketClassify) {
        this.form.belongMarketClassifyList = [
          data.regionInfo.belongMarketClassify
        ];
        this.form.belongMarketClassifyName =
          data.regionInfo.belongMarketClassifyName;
      } else {
        this.form.belongMarketClassifyList = [data.belongMarketClassify];
        this.form.belongMarketClassifyName = data.belongMarketClassifyName;
      }
      if (data) {
        this.form.regexpRegionId =
          data.intendedCountyCode ||
          data.intendedCityCode ||
          data.intendedProvinceCode;
      }
      if (this.form.regexpRegionId) {
        this.form.regexpRegionId = String(this.form.regexpRegionId);
      }
      this.pageParams.pageNo = 1;
      this.getList();
    },
    handleEmpty() {
      this.form.regexpRegionId = '1';
      this.pageParams.pageNo = 1;
      this.getList();
    },
    handleSelect(row) {
      this.dialogVisible = false;
      this.$emit('updataMarketArea', row);
    },
    getList() {
      this.loading = true;
      const params = {
        belongMarketClassifyList: this.form.belongMarketClassifyList,
        regexpRegionId: this.form.regexpRegionId,
        pageSize: this.pageParams.pageSize,
        pageNo: this.pageParams.pageNo
      };
      UC.getMarketManageAreaPageListByCon(params)
        .then((res) => {
          this.tableData = res.data.records;
          this.pageParams.total = res.data.total;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit('close');
    }
  }
};
</script>

<style lang="scss" scoped>
.pagination {
  text-align: right;
}
</style>
