<template>
  <div>
    <TableSearch>
      <template #topControl>
        <div class="text-right mr-2 mb-2">
          <el-dropdown size="small" class="mr-2">
            <el-button> 批量导出<i class="el-icon-arrow-down el-icon--right"></i> </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item>
                <el-button type="text" @click="handleExport('field')">字段权限</el-button>
              </el-dropdown-item>
              <el-dropdown-item>
                <el-button type="text" @click="handleExport('table')">子表操作权限</el-button>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <import-permission :permissionKey="permissionKey" @update-config-data="handleImport"></import-permission>
          <el-button type="primary" @click="add">新增</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="search()"></el-button>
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
            <el-button @click="preview(row)" type="text">预览</el-button>
            <el-button @click="buttonConfig(row)" type="text">按钮</el-button>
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
import {
  exportClientPermissionXlsxAction,
  exportClientTablePermissionXlsxAction,
} from '@/components/formCenter/compoments/ExportPermissionXlsx/index'
import ImportPermission from '@/components/formCenter/compoments/ExportPermissionXlsx/import'
import handleSearchSetup from '@/setup/views/handleSearch'
import { defineComponent } from 'vue'
import formCenter from '@/api/formCenter'
import { useTagTitle } from '@/setup/useTagTitle'
import { useRoute, useRouter } from '@/setup/useVueApi'

import AddPermissionNode from '../components/AddPermissionNode/index.js'
import PermissionNodeConfig from '../components/PermissionNodeConfig/index.js'
import { Message } from 'element-ui'

export default defineComponent({
  components: { OpTable, OpColumn, TableSearch, ImportPermission },
  props: {
    permissionKey: {
      type: String,
      default: '',
    },
  },
  setup(props) {
    const route = useRoute()
    const router = useRouter()
    const searchSetup = handleSearchSetup(
      {
        permissionKey: props.permissionKey,
      },
      formCenter.getPermissionNodeConfigList
    )
    const tableHeader = [
      { label: '序号', type: 'index', width: 60 },
      { key: 'permissionId', label: '标签id', width: 180 },
      { key: 'permissionKey', label: '应用key' },
      {
        key: 'permissionNodeKey',
        label: '标签key',
        width: 200,
        template: (h, props) => {
          return (
            <el-link
              type="primary"
              onClick={() => {
                update(props.row)
              }}
            >
              {props.row.permissionNodeKey}
            </el-link>
          )
        },
      },
      {
        key: 'description',
        label: '标签名称',
        width: 170,
        template: (h, props) => {
          return (
            <el-link
              type="primary"
              onClick={() => {
                updateDesc(props.row)
              }}
            >
              {props.row.description}
            </el-link>
          )
        },
      },
      { key: 'creator', label: '创建人', width: 120 },
      { key: 'createDt', label: '创建时间', width: 200, type: 'date' },
    ]
    const add = async () => {
      const form = await AddPermissionNode({
        title: '新增权限标签',
      })
      searchSetup.loading.value = true
      const permissionId = route.query.id
      form.permissionId = permissionId
      const defaulPermissionData = await formCenter.getFormPermissionDetail({
        permissionKey: props.permissionKey,
        clientType: 'PC',
      })
      await formCenter
        .createPermissionNodeConfig({
          ...form,
          permissionConfig: JSON.stringify(defaulPermissionData.table),
        })
        .finally(() => {
          searchSetup.loading.value = false
        })
      searchSetup.search()
      Message.success('新增成功')
    }
    const preview = (val) => {
      const { query } = route
      console.log(val)
      const routerData = router.resolve({
        name: 'formPermissionPreview',
        params: {
          formKey: query.formKey,
        },
        query: {
          permissionKey: val.permissionKey,
          permissionNodeKey: val.permissionNodeKey,
        },
      })
      window.open(routerData.href, '_blank')
    }
    const buttonConfig = async (row) => {}
    const update = async (row) => {
      const permissionConfig = await formCenter.getFormPermissionDetail({
        permissionKey: row.permissionKey,
        permissionNodeKey: row.permissionNodeKey,
        clientType: 'PC',
      })
      const data = {
        ...row,
        permissionConfig,
      }
      const form = await PermissionNodeConfig({
        title: '表单授权',
        data,
      })
      form.permissionConfig = JSON.stringify(form.permissionConfig.table)
      searchSetup.loading.value = true
      formCenter
        .updatePermissionNodeConfig({
          ...form,
        })
        .then(() => {
          searchSetup.search()
          Message.success('修改成功')
        })
        .finally(() => {
          searchSetup.loading.value = false
        })
    }
    const updateDesc = async (row) => {
      const form = await AddPermissionNode({
        title: '修改标签描述',
        data: row,
        type: 'edit',
      })
      searchSetup.loading.value = true
      formCenter
        .updatePermissionNodeConfig({
          ...form,
        })
        .then(() => {
          searchSetup.search()
          Message.success('修改成功')
        })
        .finally(() => {
          searchSetup.loading.value = false
        })
    }
    const handleExport = async (type) => {
      let defConfigData = await formCenter.listAndMergePermissionConfig({
        permissionKey: props.permissionKey,
      })
      if (type == 'field') {
        exportClientPermissionXlsxAction(defConfigData, props.permissionKey)
      } else if (type == 'table') {
        exportClientTablePermissionXlsxAction(defConfigData, props.permissionKey)
      }
    }
    // 导入权限
    const handleImport = async (configData) => {
      let res = await formCenter.batchUpdatePermissionNodeConfig({
        updateList: configData,
      })
      if (res.status) Message.success('批量导入成功')
    }
    const handleDelete = (row) => {
      searchSetup.loading.value = true
      formCenter
        .deletePermissionNodeConfig({
          id: row.id,
        })
        .then(() => {
          searchSetup.search()
          Message.success('删除成功')
        })
        .finally(() => {
          searchSetup.loading.value = false
        })
    }

    useTagTitle(props.permissionKey)

    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
      add,
      update,
      updateDesc,
      buttonConfig,
      handleDelete,
      preview,
      handleImport,
      handleExport,
    }
  },
})
</script>
