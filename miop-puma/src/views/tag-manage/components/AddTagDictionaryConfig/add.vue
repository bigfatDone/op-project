<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="900px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig">
      <el-form-item class="mt-3" label="管理人">
        <el-tag type="success" size="normal" class="tag" v-for="item in form.admins" :key="item.id">{{
          item.name
        }}</el-tag>
        <el-button type="primary" size="mini" @click="addPersonnelBtn()">新增管理员</el-button>
      </el-form-item>
    </SchemaForm>
    <template v-if="data">
      <div class="mt-3 mb-3 ml-3">
        <el-button type="primary" size="small" @click="addValueBtn()">新增标签值</el-button>
      </div>
      <OpTable :data="tableData" :loading="loading">
        <OpColumn label="操作" prop="operat">
          <template slot-scope="scope">
            <div>
              <el-button type="text" @click="addValue(scope.row)" v-if="scope.row.isAdd">保存</el-button>
              <el-button type="text" @click="saveValue(scope.row)" v-else-if="scope.row.isEdit">保存</el-button>
              <el-button type="text" @click="$set(scope.row, 'isEdit', true)" v-else>编辑</el-button>
              <el-popconfirm title="确定删除该标签值" @confirm="deleteValue(scope.row)" v-if="!scope.row.isAdd">
                <el-button slot="reference" type="text" class="ml-3">删除</el-button>
              </el-popconfirm>
            </div>
          </template>
        </OpColumn>
        <OpColumn label="标签值" prop="value">
          <template slot-scope="scope">
            <el-input type="text" v-model="scope.row.value" v-if="scope.row.isEdit" />
            <span v-else>{{ scope.row.value }}</span>
          </template>
        </OpColumn>
        <OpColumn label="标签值代码" prop="valueCode">
          <template slot-scope="scope">
            <el-input type="text" v-model="scope.row.valueCode" v-if="scope.row.isEdit" />
            <span v-else>{{ scope.row.valueCode }}</span>
          </template>
        </OpColumn>
        <OpColumn :width="220" label="标签值状态" prop="status">
          <template slot-scope="scope">
            <div>
              <el-radio v-model="scope.row.status" label="ENABLE" :disabled="!scope.row.isEdit">启用</el-radio>
              <el-radio v-model="scope.row.status" label="DISABLE" :disabled="!scope.row.isEdit">禁用</el-radio>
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
          layout="total, sizes, prev, pager, next,jumper"
          :total="total"
        ></el-pagination>
      </div>
    </template>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn } from '@/components/common/TableWrap'
import SchemaForm from '@/components/form/SchemaForm'
import { inputType } from '../config'
import tagManageApi from '@/api/tagManage'
import handleSearchSetup from '@/setup/views/handleSearch'
import { SelectPersonnelConfig } from './index.js'
export default {
  components: {
    SchemaForm,
    OpTable,
    OpColumn,
  },
  props: {
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Object,
      default: null,
    },
  },
  setup(props) {
    if (!props.data) return
    const tableHeader = [
      { name: '标签值', key: 'value', edit: true },
      { name: '标签值代码', key: 'valueCode', edit: true },
      { name: '标签值状态', key: 'status', width: 220 },
    ]
    const searchSetup = handleSearchSetup(
      {
        tagCode: props.data.code,
      },
      tagManageApi.getValueTagList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  data() {
    return {
      admins: [],
      dialogVisible: false,
      form: {
        id: null,
        appCodes: [],
        systemPlatform: '',
        orgIds: '',
        applicableBusinessTypes: [],
        inputType: '',
        name: '',
        code: '',
        description: '',
        admins: [],
      },
      appCodeList: [],
      uniqueKeyTypeList: [],
    }
  },
  computed: {
    formConfig({ appCodeList, uniqueKeyTypeList }) {
      return {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: '系统来源',
              key: 'systemPlatform',
              span: 12,
            },
            {
              type: 'select',
              label: '应用名称',
              key: 'appCodes',
              span: 12,
              multiple: true,
              clearable: true,
              options: appCodeList,
            },
            {
              type: 'input',
              label: '适用商场',
              key: 'orgIds',
              placeholder: '多条数据用;隔开',
              span: 12,
            },
            {
              type: 'select',
              label: '适用业务对象',
              key: 'applicableBusinessTypes',
              span: 12,
              multiple: true,
              clearable: true,
              options: uniqueKeyTypeList,
            },
            {
              type: 'radio',
              label: '标签值控制',
              key: 'inputType',
              options: inputType,
              span: 12,
            },
            {
              type: 'input',
              label: '分类名称',
              key: 'name',
              rules: [{ required: true, message: '请输入分类名称' }],
              span: 12,
            },
            {
              type: 'input',
              label: '分类代码',
              key: 'code',
              rules: [{ required: true, message: '请输入分类代码' }],
              span: 12,
            },
            {
              type: 'input',
              label: '标签描述',
              key: 'description',
              span: 24,
              subtype: 'textarea',
            },
          ],
        ],
      }
    },
  },
  created() {
    this.dialogVisible = true
    if (this.data) {
      this.getTagDetailData(this.data.id)
    } else {
      this.form.inputType = inputType[0].value
    }

    this.initOptions()
  },
  methods: {
    addPersonnelBtn() {
      SelectPersonnelConfig({
        title: '选择管理员',
        data: this.form.admins,
      }).then((data) => {
        this.form.admins = data
      })
    },
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$refs.schemaForm.validate().then(() => {
        this.$emit('returnValue', this.form)
        this.handleClose()
      })
    },
    initOptions() {
      tagManageApi.getSysPlatform().then((res) => {
        this.appCodeList = res.map((item) => ({ label: item.appName, value: item.appCode }))
      })
      tagManageApi.getUniqueKeyTypeList().then((res) => {
        this.uniqueKeyTypeList = res.map((item) => ({ label: item.name, value: item.code }))
      })
    },
    getTagDetailData(id) {
      tagManageApi.getTagDetail(id).then((res) => {
        Object.keys(this.form).forEach((key) => {
          if (key === 'orgIds' && res[key]) {
            this.form[key] = res[key].join(';')
          } else {
            this.form[key] = res[key]
          }
        })
      })
    },
    removeTag(index) {
      this.form.tagValues.splice(index, 1)
    },
    addTag() {
      this.form.tagValues.push({ value: '', valueCode: '' })
    },
    addValueBtn() {
      if ((this.tableData[0] && this.tableData[0].id) || this.tableData.length === 0) {
        this.tableData.unshift({
          tagId: this.data.id,
          valueCode: null,
          value: null,
          status: 'ENABLE',
          isEdit: true,
          isAdd: true,
        })
      }
    },
    addValue(data) {
      let params = {
        tagId: data.tagId,
        tagValues: [
          {
            valueCode: data.valueCode,
            value: data.value,
            status: data.status,
          },
        ],
      }
      if (!data.value || !data.valueCode) {
        this.$message.error('标签值和标签值代码不允许为空!')
        return
      }
      tagManageApi.addValueTag(params).then(() => {
        this.$message.success('新增标签值成功')
        this.search()
      })
    },
    saveValue(data) {
      let params = {
        tagValueId: data.id,
        valueCode: data.valueCode,
        value: data.value,
        status: data.status,
      }
      tagManageApi.modifyValueTag(params).then(() => {
        this.$message.success('编辑标签值成功')
        this.search()
      })
    },
    deleteValue(data) {
      tagManageApi.deleteValueTag({ id: data.id }).then(() => {
        this.$message.success('删除标签值成功')
        this.search()
      })
    },
  },
}
</script>

<style lang="postcss" scoped>
.tag {
  margin-right: 10px;
  margin-bottom: 5px;
}
</style>
