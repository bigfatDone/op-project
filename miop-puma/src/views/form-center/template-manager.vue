<template>
  <div>
    <TableSearch>
      <template #control>
        <el-button icon="el-icon-refresh" size="mini" @click="pageFind()"></el-button>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading">
      <OpColumn
        v-for="column in tableHeader"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
    </OpTable>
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
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import formCenterApi from '@/api/formCenter'
import handleSearchSetup from '@/setup/views/handleSearch'
import { defineComponent } from 'vue'
import ModifyTemplateFtl from './components/ModifyTemplateFtl/index'
export default defineComponent({
  name: 'TemplateManager',
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      tableHeader: [
        {
          name: '模板描述',
          key: 'description',
          template: (h, props) => {
            return (
              <el-link
                type="primary"
                onClick={() => {
                  this.edit(props.row)
                }}
              >
                {props.row.description}
              </el-link>
            )
          },
        },
        { name: '模板别名', key: 'templateName' },
        { name: '更新人', key: 'lastUpdator' },
        { name: '更新时间', key: 'lastUpdateDt', type: 'date' },
      ],
    }
  },
  setup(props) {
    const searchSetup = handleSearchSetup({}, formCenterApi.getTemplateList)
    searchSetup.search()

    return {
      ...searchSetup,
    }
  },
  methods: {
    async edit(item) {
      try {
        const template = await formCenterApi.getTemplateById(item.id)
        const form = await ModifyTemplateFtl({
          data: template,
        })
        await formCenterApi.modifyTemplate({
          id: item.id,
          ...form,
        })
        this.$message.success('修改成功')
      } catch (error) {
        this.$message.error('修改失败')
      }
    },
  },
})
</script>
