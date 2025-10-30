<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="应用key">
              <el-input v-model="params.permissionKey" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="应用名称"> <el-input v-model="params.name" clearable></el-input> </el-form-item
          ></el-col>
          <el-col :span="6">
            <el-form-item label="表单key">
              <el-input v-model="params.formKey" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #topControl>
        <div class="text-right mr-2">
          <el-button type="primary" @click="add">新增</el-button>
        </div>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading">
      <OpColumn
        v-for="column in tableHeader"
        :key="column.key"
        :type="column.type"
        :prop="column.key"
        :label="column.label"
        :width="column.width"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :showTooltip="column.showTooltip"
      ></OpColumn>
      <OpColumn label="操作" width="120px" fixed="right">
        <template #default="{ row }">
          <div>
            <el-popconfirm :title="`确定删除吗？`" @confirm="handleDelete(row)">
              <el-button slot="reference" type="text" class="ml-3">删除</el-button>
            </el-popconfirm>
          </div>
        </template>
      </OpColumn>
    </OpTable>
    <div class="text-right pt-2">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import handleSearchSetup from '@/setup/views/handleSearch'
import { defineComponent, ref, onActivated, onMounted } from 'vue'
import { useRoute, useRouter } from '@/setup/useVueApi'
import AddPermissionClient from '../components/AddPermissionClient/index.js'
import formCenter from '@/api/formCenter'
import { Message } from 'element-ui'
export default defineComponent({
  components: { OpTable, OpColumn, TableSearch },
  name: 'permissionDesign',
  setup() {
    const router = useRouter()

    const loading = ref(false)
    const total = ref(0)
    const searchSetup = handleSearchSetup(
      {
        name: '',
        permissionKey: '',
        formKey: '',
      },
      formCenter.getFormPermissionList
    )
    const tableHeader = [
      { label: '序号', type: 'index', width: 60 },
      {
        key: 'name',
        label: '应用名称',
        width: 300,
        template: (h, props) => {
          return (
            <el-link
              type="primary"
              onClick={() => {
                openPermissionDetail(props.row)
              }}
            >
              {props.row.name}
            </el-link>
          )
        },
      },
      { key: 'permissionKey', label: '应用key' },
      { key: 'formKey', label: '表单key' },
      { key: 'creator', label: '创建人', width: 120 },
      { key: 'createDt', label: '创建时间', width: 180, type: 'date' },
    ]

    const setParamsByRoute = () => {
      const route = useRoute()
      const { query } = route
      if (query) {
        searchSetup.params.formKey = query.formKey
      }
    }

    const openPermissionDetail = (row) => {
      router.push({
        name: 'clientPermission',
        params: {
          permissionKey: row.permissionKey,
        },
        query: {
          id: row.id,
          formKey: row.formKey,
        },
      })
    }
    const add = async () => {
      const res = await AddPermissionClient({
        title: '新增应用',
      })
      searchSetup.loading.value = true
      formCenter
        .createPermissionConfig({
          ...res,
        })
        .then(() => {
          Message.success('新增成功')
          searchSetup.search()
        })
        .finally(() => {
          searchSetup.loading.value = false
        })
    }
    const handleDelete = (row) => {}

    onMounted(() => {
      setParamsByRoute()
      searchSetup.search()
    })

    onActivated(() => {
      setParamsByRoute()
      searchSetup.search()
    })
    return {
      loading,
      total,
      tableHeader,
      ...searchSetup,
      add,
      handleDelete,
    }
  },
})
</script>
