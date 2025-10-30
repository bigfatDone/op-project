<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="900px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig"></SchemaForm>
    <el-card class="mt-2">
      <OpTable
        :data="tableData"
        :loading="loading"
        :maxHeight="300"
        :bottomOffset="10"
        ref="selectTable"
        @select="handleSelect"
        @select-all="handleSelect"
      >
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
          :selectable="column.selectable"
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
    </el-card>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import SchemaForm from '@/components/form/SchemaForm'
import eventTrackApi from '@/api/eventTrack'
import { groupType } from '../config'
import handleSearchSetup from '@/setup/views/handleSearch'
import tableSelectSetupFactory from '@/setup/views/handleTableSelect'
import { ref, watch, computed } from 'vue'
export default {
  components: {
    SchemaForm,
    OpTable,
    OpColumn,
    // TableSearch,
  },
  props: {
    projectId: {
      type: String,
      default: '',
    },
    subAppId: {
      type: String,
      defualt: '',
    },
    type: {
      type: String,
      default: 'add',
    },
    row: {
      type: Object,
      default: () => {},
    },
  },
  setup(props) {
    const form = ref(
      Object.assign(
        {
          name: '',
          groupType: 'PAGE_VIEW',
        },
        props.row
      )
    )

    const title = computed(() => {
      if (props.type === 'add') {
        return '新增配置'
      } else {
        return '修改配置'
      }
    })

    // 搜索逻辑
    // 请求工厂函数
    const createApiFunc = () => {
      const map = {
        PAGE_VIEW: eventTrackApi.getPageViewList,
        ELEMENT: eventTrackApi.getElementPage,
      }
      return {
        handle() {
          return map[form.value.groupType]
        },
        type: 'async',
      }
    }
    const searchSetup = handleSearchSetup(
      { name: '', pageSize: 20, subAppId: props.subAppId, projectId: props.projectId },
      createApiFunc()
    )
    // 关联类型切换时重新刷新, 并清空已选菜单
    watch(form, (form, prevForm) => {
      if (form.groupType !== prevForm.groupType) {
        searchSetup.search()
        setSeletedData([])
      }
    })
    // table选择逻辑
    const { selectTable, selectData, handleSelect, defaultSelectData, setSeletedData } = tableSelectSetupFactory(
      searchSetup.tableData
    )
    searchSetup.search()
    return {
      form,
      title,
      selectTable,
      selectData,
      defaultSelectData,

      handleSelect,
      ...searchSetup,
    }
  },
  data() {
    return {
      tableHeader: [
        { width: 50, type: 'selection' },
        { name: '名称', width: 150, key: 'name', edit: true },
        { name: '类型', width: 120, key: 'uniqueKeyType' },
        { name: 'id', key: 'uniqueKey' },
      ],
      dialogVisible: true,
      formConfig: {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'select',
              label: '关联类型',
              key: 'groupType',
              options: groupType,
              span: 12,
            },
            {
              type: 'input',
              label: '分组名称',
              key: 'name',
              rules: [{ required: true, message: '请输入页面名称' }],
              span: 12,
            },
          ],
        ],
      },
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$refs.schemaForm.validate().then(() => {
        this.$emit('returnValue', {
          ids: this.selectData.map((item) => item.id || item),
          ...this.form,
        })
        this.handleClose()
      })
    },
  },
}
</script>
