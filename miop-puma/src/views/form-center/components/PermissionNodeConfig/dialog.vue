<template>
  <el-dialog
    :title="dialogTitle"
    :visible.sync="dialogVisible"
    width="80%"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
    class="form-permission"
  >
    <el-row style="height: 50px; line-height: 50px" :gutter="10">
      <el-col :span="8">
        <el-input placeholder="请输入内容" v-model="keyword" clearable>
          <template slot="prepend">表字段名</template>
        </el-input>
      </el-col>
      <el-col :span="3">
        <span>系统字段：</span>
        <el-switch v-model="filterSystemField" active-color="#13ce66" inactive-color="#ff4949"></el-switch>
      </el-col>
    </el-row>
    <table class="table table-bordered form-auth__table" style="border-spacing: 0; width: 100%">
      <thead style="table-layout: fixed">
        <tr>
          <th width="20%" rowspan="2">表单字段</th>
          <th width="20%" rowspan="2">模型字段</th>
          <th width="20%">只读权限</th>
          <th width="20%">编辑权限</th>
          <th width="20%">必填权限</th>
          <th width="20%">是否隐藏</th>
        </tr>
        <tr>
          <td style="text-align: right">
            <el-button @click="clickAll('read', 'everyone')">所有人</el-button>
            <el-button @click="clickAll('read', 'none')">无权限</el-button>
          </td>
          <td>
            <el-button @click="clickAll('write', 'everyone')">所有人</el-button>
            <el-button @click="clickAll('write', 'none')">无权限</el-button>
          </td>
          <td>
            <el-button @click="clickAll('required', 'everyone')">所有人</el-button>
            <el-button @click="clickAll('required', 'none')">无权限</el-button>
          </td>
          <td style="text-align: center">
            <el-button @click="hideOrShowAll()">{{ checkIsAllhide ? '隐藏' : '显示' }}</el-button>
          </td>
        </tr>
      </thead>
      <template v-if="fieldPermissions.length">
        <tbody class="filed_body">
          <template v-for="(table, idx) in fieldPermissions">
            <tr
              :key="table.name + '_' + idx"
              v-if="table.entityFieldList && table.entityFieldList.length"
              v-show="whenSearchKeyword(table.name)"
            >
              <th colspan="2">
                <span style="float: left"> 表名：{{ table.description }} ({{ table.name }})</span>
                <span v-if="!table.main" class="sub-auth__span"></span>
              </th>
              <th colspan="3" align="left" v-if="table.relation !== 'MAIN'">
                <el-checkbox
                  v-for="(tablePermission, index) in table.tablePermission"
                  v-model="tablePermission.value"
                  :label="tablePermission.label"
                  :key="index"
                  >{{ tablePermission.label }}</el-checkbox
                >
              </th>
            </tr>
            <template v-for="(field, fIndex) in table.entityFieldList">
              <tr
                :key="field.name + '_' + fIndex + '_' + idx"
                v-if="isShowField(field.cannotConfig)"
                v-show="!field.hidden"
              >
                <td>
                  <span v-if="indexOf(field.customFieldName || field.description, '固定文本')">固定文本</span>
                  <span v-if="!indexOf(field.customFieldName || field.description, '固定文本')" class="font-semibold">{{
                    field.customFieldName || field.description
                  }}</span>
                </td>
                <td>
                  <span>{{ field.description }}</span>
                </td>
                <td>
                  <div style="display: flex; justify-content: space-around">
                    <div style="width: 50px">{{ rightToDesc(field['read']) }}</div>
                    <el-switch
                      v-if="field.read[0] && field.read[0].type"
                      v-model="field.read[0].type"
                      active-value="everyone"
                      style="margin-right: 20px"
                      inactive-value="none"
                    >
                    </el-switch>
                    <el-button icon="el-icon-edit-outline" @click="fieldDialog(field, 'read')"></el-button>
                  </div>
                </td>
                <td>
                  <div style="display: flex; justify-content: space-around">
                    <div style="width: 50px">{{ rightToDesc(field['write']) }}</div>
                    <el-switch
                      v-if="field.write[0] && field.write[0].type"
                      v-model="field.write[0].type"
                      active-value="everyone"
                      style="margin-right: 20px"
                      inactive-value="none"
                    >
                    </el-switch>
                    <el-button icon="el-icon-edit-outline" @click="fieldDialog(field, 'write')"></el-button>
                  </div>
                </td>
                <td>
                  <div style="display: flex; justify-content: space-around">
                    <div style="width: 50px">{{ rightToDesc(field['required']) }}</div>
                    <el-switch
                      v-if="field.required[0] && field.required[0].type"
                      v-model="field.required[0].type"
                      active-value="everyone"
                      style="margin-right: 20px"
                      inactive-value="none"
                    >
                    </el-switch>
                    <el-button icon="el-icon-edit-outline" @click="fieldDialog(field, 'required')"></el-button>
                  </div>
                </td>
                <td>
                  {{ checkIshide(field) }}
                  <el-button @click="hideColumn(field)">{{ checkIshide(field) == '是' ? '显示' : '隐藏' }}</el-button>
                </td>
              </tr>
            </template>
          </template>
        </tbody>
      </template>
      <template v-else>
        <tr>
          <td colspan="5">
            <el-alert center type="error" description="暂无表和字段" />
          </td>
        </tr>
      </template>
    </table>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { computed, defineComponent, ref, watch } from 'vue'
const permissionList = [
  {
    currentProfile: null,
    type: 'everyone',
    title: '所有人',
  },
  {
    currentProfile: null,
    type: 'distributor',
    title: '经销商',
  },
  {
    currentProfile: null,
    type: 'jtGroup',
    title: '集团',
  },
  {
    currentProfile: null,
    type: 'user',
    title: '用户',
  },
  {
    currentProfile: null,
    type: 'org',
    title: '组织',
  },
  {
    currentProfile: null,
    type: 'pos',
    title: '岗位',
  },
  {
    currentProfile: null,
    type: 'role',
    title: '角色',
  },
  {
    currentProfile: null,
    type: 'none',
    title: '无',
  },
]
export default defineComponent({
  props: {
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Object,
      default: () => {},
    },
  },
  setup(props, { emit }) {
    const dialogVisible = ref(true)
    const dialogTitle = computed(() => {
      return `${props.title}(${props.data.permissionNodeKey})`
    })
    const handleClose = () => {
      dialogVisible.value = false
      emit('close')
    }

    const submit = () => {
      const result = {
        ...props.data,
      }
      result.permissionConfig.table = fieldPermissions.value
      emit('returnValue', result)
      handleClose()
    }

    const fieldPermissions = ref([])
    fieldPermissions.value = [...props.data.permissionConfig.table]

    /**
     * 权限切换操作
     */
    const clickAll = (rightType, type) => {
      for (let index = 0; index < fieldPermissions.value.length; index++) {
        let fields = fieldPermissions.value[index].entityFieldList
        for (let j = 0, f; (f = fields[j++]); ) {
          f[rightType] = [{ type }]
        }
      }
    }
    const hideOrShowAll = () => {
      if (checkIsAllhide.value) {
        clickAll('read', 'none')
        clickAll('write', 'none')
        clickAll('required', 'none')
      } else {
        clickAll('read', 'everyone')
        clickAll('write', 'none')
        clickAll('required', 'none')
      }
    }
    const checkIsAllhide = computed(() => {
      for (let index = 0; index < fieldPermissions.value.length; index++) {
        const fields = fieldPermissions.value[index].entityFieldList
        if (fields && fields.constructor == Array) {
          for (let j = 0; j < fields.length; j++) {
            const field = fields[j]
            if (checkIshide(field) == '否') {
              return true
            }
          }
        }
      }
      return false
    })
    const hideColumn = (field) => {
      if (checkIshide(field) == '否') {
        field.read = [{ type: 'none' }]
        field.required = [{ type: 'none' }]
        field.write = [{ type: 'none' }]
      } else {
        field.read = [{ type: 'everyone' }]
        field.required = [{ type: 'none' }]
        field.write = [{ type: 'everyone' }]
      }
    }

    // 字段过滤
    const keyword = ref('')
    const filterSystemField = ref(false)
    watch(filterSystemField, (val) => {
      filterFieldList()
    })
    watch(keyword, (val) => {
      filterFieldList()
    })
    const filterFieldList = () => {
      fieldPermissions.value.map((table) => {
        table.entityFieldList.map((field) => {
          if (!keyword.value) {
            Object.hasOwnProperty.call(field, 'hidden') && delete field.hidden
          } else if (field.customFieldName.indexOf(keyword.value) == -1) {
            field.hidden = true
          } else {
            field.hidden = false
          }

          if (field.cannotConfig && filterSystemField.value) {
            field.hidden = true
          }
        })
      })
    }
    const whenSearchKeyword = (name) => {
      let show = true
      if (!keyword.value) return show
      const table = fieldPermissions.value.find((table) => table.name === name)
      if (table) {
        const fields = table.entityFieldList.filter((field) => {
          return !field?.hidden
        })
        show = fields.length > 0
      }
      return show
    }
    const indexOf = (data, val) => {
      if (!data) return false
      if (data.indexOf(val) != -1) {
        return true
      }
      return false
    }
    const isShowField = (cannotConfig) => {
      return !cannotConfig
    }

    // 权限翻译和展示
    const permissionObj = ref({})
    permissionObj.value = [...permissionList]
    permissionObj.value = permissionObj.value.reduce((acc, cur) => {
      acc[cur.type] = cur.title
      return acc
    }, {})
    const rightToDesc = (right) => {
      let desc = ''
      right.forEach((element) => {
        if (desc) {
          desc += ' 和 '
        }
        let str = permissionObj.value[element.type]
        if (element.name) {
          str += `:${element.name}`
        } else if (element.id) {
          str += `:${element.id}`
        }
        desc += str
      })
      return desc
    }

    const checkIshide = (file) => {
      let desc = '是'
      if (file && file.read && file.read.length > 0) {
        if (file.read[0].type != 'none') {
          desc = '否'
          return desc
        }
      }
      if (file && file.required && file.required.length > 0) {
        if (file.required[0].type != 'none') {
          desc = '否'
          return desc
        }
      }
      if (file && file.write && file.write.length > 0) {
        if (file.write[0].type != 'none') {
          desc = '否'
          return desc
        }
      }
      return desc
    }

    const fieldDialog = (field, type) => {
      console.log('fieldDialog')
    }

    return {
      dialogVisible,
      dialogTitle,
      handleClose,
      submit,

      keyword,
      filterSystemField,
      indexOf,
      isShowField,
      whenSearchKeyword,

      fieldPermissions,
      clickAll,
      hideOrShowAll,
      checkIsAllhide,
      rightToDesc,
      fieldDialog,
      hideColumn,
      checkIshide,
    }
  },
})
</script>

<style lang="scss">
.form-permission {
  table tbody {
    display: block;
    height: 450px;
    overflow-y: scroll;
  }
  table thead,
  tbody tr {
    display: table;
    width: 100%;
    table-layout: fixed;
  }
  table thead {
    font-size: 15px;
    // width: calc( 60vw - 1em )
  }
  table thead th {
    background: #ccc;
  }

  .el-dialog__body {
    padding: 10px;
  }

  .filed_body .el-button {
    float: right;
    padding: 4px 6px !important;
  }

  i.btn-tip {
    margin-right: 5px;
  }
  .form-auth__table th,
  .form-auth__table td {
    border-top: 1px solid #e7eaec;
    border-left: 1px solid #e7eaec;
    line-height: 1.4em;
    padding: 8px;
    vertical-align: middle;
  }

  .form-auth__table > thead > tr > th,
  .form-auth__table > tbody > tr > th {
    background: #fafafa;
  }

  .table {
    border-bottom: 1px solid #e7eaec;
    border-right: 1px solid #e7eaec;
    display: table;
    width: 100%;
    table-layout: fixed;
  }

  .sub-auth__span {
    float: left;
    margin-left: 20px;
  }

  .sub-auth__span .el-checkbox__label {
    font-size: 12px !important;
  }

  ::-webkit-scrollbar {
    /*滚动条整体样式*/
    width: 5px;
  }
  ::-webkit-scrollbar-button {
    display: none;
  }
  ::-webkit-scrollbar-thumb {
    border-radius: 20px;
    background: rgba(0, 0, 0, 0.3);
  }
  ::-webkit-scrollbar-track {
    background: #ededed;
  }
}
</style>
