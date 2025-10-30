<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="属性名">
              <el-input class="w-full" v-model="params.name" clearable @keyup.enter.native="search"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="值">
              <el-input class="w-full" v-model="params.value" clearable @keyup.enter.native="search"></el-input>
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
            <el-button type="text" @click="update(row)">修改</el-button>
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
import eventTrack from '@/api/eventTrack'
import AddKeyConfig from './components/AddKeyConfig'
import { Message } from 'element-ui'
import { defineComponent, ref } from 'vue'
export default defineComponent({
  components: { OpTable, OpColumn, TableSearch },
  setup() {
    const params = ref({
      pageNo: 1,
      pageSize: 10,
      name: '',
      value: '',
    })
    const loading = ref(false)
    const total = ref(0)
    const searchSetup = handleSearchSetup(
      {
        name: '',
        value: '',
      },
      eventTrack.getAttrConfList
    )
    searchSetup.search()
    const tableHeader = [
      { label: '序号', type: 'index', width: 60 },
      { key: 'name', label: '属性名', width: 200 },
      { key: 'value', label: '属性值', width: 200 },
      { key: 'remark', label: '值描述' },
    ]
    const add = () => {
      AddKeyConfig({
        title: '新增属性',
      }).then((form) => {
        loading.value = true
        eventTrack
          .createAttrConf(form)
          .then(() => {
            Message.success('新增成功')
            searchSetup.search({
              pageNo: 1,
            })
          })
          .finally(() => {
            loading.value = false
          })
      })
    }
    const update = (row) => {
      AddKeyConfig({
        title: '修改属性',
        data: row,
      }).then((form) => {
        eventTrack
          .updateAttrConf(form)
          .then(() => {
            loading.value = true
            Message.success('修改成功')
            searchSetup.search()
          })
          .finally(() => {
            loading.value = false
          })
      })
    }
    const handleDelete = (row) => {
      loading.value = true
      eventTrack
        .deletedAttrConf(row.id)
        .then(() => {
          Message.success('删除成功')
          searchSetup.search()
        })
        .finally(() => {
          loading.value = false
        })
    }
    return {
      loading,
      params,
      total,
      tableHeader,
      ...searchSetup,
      add,
      update,
      handleDelete,
    }
  },
})
</script>
