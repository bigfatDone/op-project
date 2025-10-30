<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="5">
            <el-form-item label="应用名称">
              <el-input v-model="params.appCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="标签分类名">
              <el-input v-model="params.name" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="所属商场">
              <el-input v-model="params.orgId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #topControl>
        <div class="text-right mr-2">
          <el-button type="primary" @click="add">新增</el-button>
        </div>
      </template>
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
            <el-button type="text" class="mr-2" @click="edit(scope.row)">编辑</el-button>
            <el-button type="text" @click="deleteTag(scope.row)">删除</el-button>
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
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import tagManageApi from '@/api/tagManage'
import { AddTagDictionaryConfig } from './components/AddTagDictionaryConfig'
import { mapState } from 'vuex'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      showAdvance: false,
      tableData: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        appCode: '',
        name: '',
        orgId: '',
      },
      appCodeList: [],
      total: 0,
      columns: [
        {
          name: '序号',
          type: 'index',
          width: 50,
        },
        {
          name: '应用名称',
          key: 'appCodes',
          width: 220,
          template: (h, props) => {
            let value = []
            const appCodes = props.row.appCodes
            this.appCodeList.forEach((item) => {
              if (Array.isArray(appCodes) && appCodes.some((i) => i === item.value)) {
                value.push(item.label)
              }
            })
            return h('span', value.join(';'))
          },
        },
        {
          name: '系统来源',
          key: 'systemPlatform',
          width: 100,
        },
        {
          name: '标签分类名',
          key: 'name',
          width: 100,
        },
        {
          name: '标签值',
          key: 'tagValues',
          showTooltip: true,
          template: (h, props) => {
            let value = []
            for (const i of props.row.tagValues) {
              if (i.value) value.push(i.value)
            }
            return h('span', value.join(';'))
          },
          tooltipTemplate: (h, props) => {
            let value = []
            for (const i of props.row.tagValues) {
              if (i.value) value.push(i.value)
            }
            return h('div', { style: { maxWidth: '600px' } }, value.join('；'))
          },
        },
        {
          name: '标签描述',
          key: 'description',
          width: 160,
        },
        {
          name: '所属商场',
          key: 'orgIds',
          width: 100,
          template: (h, props) => {
            let value = props.row.orgIds ? props.row.orgIds.join(';') : ''
            return h('span', value)
          },
        },
        {
          name: '创建人',
          key: 'creator',
          width: 80,
        },
        {
          name: '创建时间',
          key: 'createDt',
          width: 160,
          type: 'date',
        },
      ],
    }
  },
  computed: {
    ...mapState({
      userId: (state) => state.userInfo.currentUser.globalId,
    }),
  },
  created() {
    this.search()
    this.initOptions()
  },
  methods: {
    initOptions() {
      tagManageApi.getSysPlatform().then((res) => {
        this.appCodeList = res.map((item) => ({ label: item.appName, value: item.appCode }))
      })
    },
    edit(val) {
      if (val.adminIds && val.adminIds.length > 0 && !val.adminIds.some((i) => i === this.userId)) {
        this.$message.error('当前用户暂无权限访问')
        return
      }
      AddTagDictionaryConfig({
        title: '编辑标签',
        data: val,
      }).then((form) => {
        const params = this.handleParams(form)
        tagManageApi.modifyTag(params).then((res) => {
          this.$message.success('更新成功')
          this.pageFind()
        })
      })
    },
    deleteTag(val) {
      if (val.adminIds && val.adminIds.length > 0 && !val.adminIds.some((i) => i === this.userId)) {
        this.$message.error('没有删除权限')
        return
      }
      tagManageApi.deleteTag({ id: val.id }).then((res) => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    handleParams(form) {
      const params = {
        tagValues: form.tagValues,
      }
      for (let key in form) {
        params[key] = Array.isArray(form[key]) && form[key].length === 0 ? undefined : form[key]
        if (key === 'orgIds') {
          params[key] = params[key] ? params[key].split(';') : []
        } else if (key === 'admins') {
          const adminIds = form[key] && form[key].length > 0 ? form[key].map((item) => item.id) : []
          adminIds.push(this.userId)
          params.adminIds = [...new Set(adminIds)]
        }
      }
      return params
    },
    add() {
      AddTagDictionaryConfig({
        title: '新增标签',
      }).then((form) => {
        const params = this.handleParams(form)
        tagManageApi.createTag(params).then((res) => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    pageFind() {
      this.loading = true
      tagManageApi
        .getTagList({ ...this.params, userId: this.userId })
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
