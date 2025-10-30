<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-row>
          <el-form label-width="100px">
            <el-col :span="4">
              <el-form-item label="权限类型">
                <el-select v-model="params.parentId" placeholder="请选择" @change="search" clearable>
                  <el-option
                    v-for="item in parentIdList"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item label="名称">
                <el-input v-model="params.name" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="排序规则">
                <el-select v-model="params.collation" placeholder="请选择" @change="search" clearable>
                  <el-option
                    v-for="item in collations"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="2">
              <el-button plain type="primary" @click="search">搜索</el-button>
            </el-col>
            <el-col :span="2">
              <el-button type="primary" @click="add">新增权限</el-button>
            </el-col>
          </el-form>
        </el-row>
      </template>
      <template #topControl> </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading" :updateToFix="300">
      <OpColumn
        v-for="column in columns"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :min-width="column.minWidth"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
      <OpColumn label="操作" fixed="right" :width="100">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="edit(scope.row)">编辑</el-button>
            <el-popconfirm :title="`确定删除${scope.row.name}？`" @confirm="deleted(scope.row)">
              <el-button slot="reference" type="text" class="ml-3">删除</el-button>
            </el-popconfirm>
          </div>
        </template>
      </OpColumn>
    </OpTable>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next"
        :total="total"
      >
      </el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import commodityCenterApi from '@/api/commodityCenter.js'
import { datasourceSystemList } from './components/config'
import AuthorityUtilConfigNew from './components/AuthorityUtilConfigNew'
import GroupPriceVersionAuthorityConfig from './components/GroupPriceVersionAuthorityConfig'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      parentIdList: [
        { label: '产品权限配置', value: '1662995746944167938' },
        { label: '商品权限配置', value: '1662995925378248706' },
        { label: '集团价格版本权限', value: '1662995925378248707' },
      ],
      collations: [
        { label: '顺序排序', value: '1' },
        { label: '倒序排序', value: '2' },
        { label: '更新时间顺序排序', value: '3' },
        { label: '更新时间倒序排序', value: '4' },
      ],
      datasourceSystems: datasourceSystemList,
      loading: false,
      showAdvance: false,
      tableData: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        parentId: '1662995746944167938',
        collation: '1',
        name: '',
      },
      total: 0,
      columns: [
        {
          name: '序号',
          type: 'index',
          width: 50,
        },
        {
          name: '权限名称',
          key: 'name',
          width: 300,
        },
        {
          name: '备注(方便用作查询)',
          key: 'subtitle',
          width: 300,
        },
        {
          name: '用户配置',
          key: 'param',
          width: 450,
        },
        {
          name: '排序',
          key: 'sort',
          width: 80,
        },
        {
          name: '最后更新人',
          key: 'lastUpdator',
          width: 80,
        },
        {
          name: '最后更新时间',
          key: 'lastUpdateDt',
          //width: 160,
          type: 'date',
        },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    deleted(val) {
      commodityCenterApi.deleteCatalog({ id: val.id }).then((res) => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    clearCache() {
      commodityCenterApi.clearCache().then((res) => {
        this.$message.success('清理成功')
        this.pageFind()
      })
    },
    edit(val) {
      if("1662995925378248707" == this.params.parentId) {
        GroupPriceVersionAuthorityConfig({
        title: '编辑权限',
        data: val,
        }).then((form) => {
          commodityCenterApi.updateCatalog(form).then((res) => {
              this.$message.success('更新成功')
              this.search()
            })
        })
      }else{
        AuthorityUtilConfigNew({
        title: '编辑权限',
        data: val,
        }).then((form) => {
          commodityCenterApi.updateCatalog(form).then((res) => {
              this.$message.success('更新成功')
              this.search()
            })
        })
      }

    },
    handleParams(form) {
      const params = {
        tagValues: form.tagValues,
      }
      for (let key in form) {
        params[key] = Array.isArray(form[key]) && form[key].length === 0 ? undefined : form[key]
        if (key === 'orgIds') {
          params[key] = params[key] ? params[key].split(';') : []
        }
      }
      return params
    },
    add() {
      if("1662995925378248707" == this.params.parentId) {
        GroupPriceVersionAuthorityConfig({
        title: '新增权限',
        data: {parentId: this.params.parentId},
      }).then((form) => {
        console.log(form);
        if (form.id) {
          commodityCenterApi.updateCatalog(form).then((res) => {
            this.$message.success('更新成功')
            this.search()
          })
        }else{
          commodityCenterApi.createCatalog(form).then((res) => {
            this.$message.success('新增成功')
            this.search()
          })
        }
      })
      }else{
        AuthorityUtilConfigNew({
        title: '新增权限',
        data: {parentId: this.params.parentId},
      }).then((form) => {
        console.log(form);
        if (form.id) {
          commodityCenterApi.updateCatalog(form).then((res) => {
            this.$message.success('更新成功')
            this.search()
          })
        }else{
          commodityCenterApi.createCatalog(form).then((res) => {
            this.$message.success('新增成功')
            this.search()
          })
        }
      })
      }


    },
    pageFind() {
      this.loading = true
      commodityCenterApi
        .listCatalogByTreeByCondition({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = Number(res.total)
        })
        .catch(() => {
          this.loading = false
        })
    },
    // 处理翻页
    handleCurrentChange(val) {
      this.params.pageNo = val
      this.pageFind()
    },
    // 单页数量控制
    handleSizeChange(val) {
      this.params.pageNo = 1
      this.params.pageSize = val
      this.pageFind()
    },
    search() {
      this.params.pageNo = 1
      this.pageFind()
    },
  },
}
</script>
