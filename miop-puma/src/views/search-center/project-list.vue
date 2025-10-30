<template>
  <div v-loading="loading">
    <div class="text-right">
      <el-button type="primary" @click="add">新增</el-button>
      <el-button icon="el-icon-refresh" @click="search"></el-button>
    </div>
    <el-row :gutter="10" class="mt-2">
      <el-col :span="6" v-for="item in tableData" :key="item.id">
        <el-card shadow="hover" class="relative bg-blue-50" @click.native="toDetail(item)">
          <el-popconfirm :title="`确定删除${item.name}吗？`" @confirm="handleDelete(item)">
            <svg-icon
              slot="reference"
              icon-class="deleted"
              class="absolute right-4 top-4 cursor-pointer"
              @click.stop.prevent
            ></svg-icon>
          </el-popconfirm>
          <div class="text-center text-xl font-semibold">{{ item.name }}</div>
          <div class="mt-2 text-sm text-gray-600">
            <div>业务编码：{{ item.bizId }}</div>
            <div>索引数量：{{ item.numberOfIndex }}</div>
            <div>创建时间：{{ item.createDt | dateFormat }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next,jumper"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import handleSearchSetup from '@/setup/views/handleSearch'
import searchCenterApi from '@/api/searchCenter.js'
import AddSearchProject from './components/AddSearchProject'
export default {
  setup() {
    const searchSetup = handleSearchSetup(
      {
        pageSize: 10,
        orderDescs: [
          {
            col: 'create_dt',
            asc: true,
          },
        ],
      },
      searchCenterApi.getSearchProjectList
    )
    searchSetup.search()
    return {
      ...searchSetup,
    }
  },

  methods: {
    add() {
      AddSearchProject().then((form) => {
        searchCenterApi.addSearchProject(form).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    toDetail(item) {
      this.$router.push({
        name: 'searchProjectDetail',
        params: {
          id: item.id,
        },
        query: {
          name: item.name,
        },
      })
    },
    handleDelete(item) {
      this.loading = true
      searchCenterApi
        .deletedSearchProject({
          ids: [item.id],
        })
        .then(() => {
          this.$message.success('删除成功')
          this.pageFind()
        })
        .finally(() => {
          this.loading = false
        })
    },
  },
}
</script>
