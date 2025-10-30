<template>
  <el-dialog title="目录管理" :visible.sync="dialogVisible" width="70%" :before-close="handleClose">
    <Card v-loading="loading">
      <div slot="content" class="op-menu-select">
        <DirectoryTree ref="tree" class="op-menu-select-tree" :root-id="rootId" v-bind="treeProps" @checkChange="onTreeChcekChange" @treeChange="onTreeChange">
          <template #operate="{ checkedNodes }">
            <el-button type="text" :disabled="checkedNodes.length === 0" @click="onTreeOperate(checkedNodes, 'edit')">
              <span>编辑</span>
            </el-button>
            <el-button type="text" :disabled="checkedNodes.length === 0" @click="onTreeOperate(checkedNodes, 'delete')">
              <span>删除</span>
            </el-button>
            <el-button type="text" :disabled="checkedNodes.length === 0" @click="onTreeOperate(checkedNodes, 'add')">
              <span>添加子目录</span>
            </el-button>
          </template>
        </DirectoryTree>

        <el-form
          v-if="checkedNodes.length > 0"
          ref="paramsRef"
          :disabled="type === 'view'"
          :model="params"
          :inline="true"
          :rules="rules"
          size="mini"
          label-width="120px"
          class="op-menu-select-form"
        >
          <el-row type="flex" style="flex-wrap: wrap">
            <el-col :span="12">
              <el-form-item label="适用系统" prop="applicableSystem">
                <el-select v-model="params.applicableSystem" disabled placeholder="请选择" size="mini" style="width: 92%" clearable>
                  <el-option v-for="item in applicableSystemList" :key="item.id" :label="item.appName" :value="item.appCode"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="适用对象" prop="applicableType">
                <el-select v-model="params.applicableType" placeholder="请选择" size="mini" style="width: 92%" clearable>
                  <el-option label="商品" value="commodity"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="目录名称" prop="name">
                <el-input v-model="params.name"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="目录ID" prop="id">
                <el-input v-model="params.id" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="上级目录" prop="parentIds">
                <el-cascader v-model="params.parentIds" style="width: 92%" disabled :props="{ checkStrictly: true }" :options="catalogOptions"></el-cascader>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="标签配置">
                <el-tag v-for="item in tagSets" :key="item.tagCode" size="small" type="success" class="op-margin-left-5 op-margin-bottom-5">
                  {{ item.valueName }}
                </el-tag>
                <el-button type="primary" icon="el-icon-plus" style="padding: 4px 6px; margin-left: 10px" @click="configTag"></el-button>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="目录副标题" prop="subtitle">
                <el-input v-model="params.subtitle"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="目录图片">
                <FileUpload v-model="uploadList" :is-upload="isHandle !== 3" :multiple="false" :accept="acceptList"></FileUpload>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="指定排序" prop="relaCommodityIdString">
                <el-input v-model="params.relaCommodityIdString" style="width: 200%" placeholder="多个使用,隔开" />
              </el-form-item>
            </el-col>
            <el-col v-if="type !== 'view'" class="text-align" :span="24">
              <el-button @click="handleClose">取 消</el-button>
              <el-button type="primary" :loading="btnLoading" @click="save">确 定</el-button>
            </el-col>
          </el-row>
        </el-form>

        <div v-else class="el-table__empty-text">请选择目录</div>
      </div>
    </Card>

    <tag-select ref="tagSelectRef" @saveTag="saveTag"></tag-select>
  </el-dialog>
</template>

<script>
import Card from '@/components/common/NormalCard.vue'
import DirectoryTree from '../../op-directory-tree/index'
import TagSelect from './TagSelect.vue'
import FileUpload from '~pkg/op-file-upload'
import {
  getCommodityPages,
  getDepartmentListByConToPost,
  catalogCreate,
  catalogDetail,
  catalogDelete,
  catalogTree,
  catalogModify,
  getApplicableSystem
} from '../../request-server/api/menuSelect'

export default {
  name: 'OpMenuSelect',

  components: {
    DirectoryTree,
    Card,
    FileUpload,
    TagSelect
  },

  props: {
    visible: {
      type: Boolean,
      required: true
    },
    rootId: {
      type: String,
      required: true
    },
    applicableSystem: {
      type: String,
      required: true
    },
    treeProps: {
      type: Object,
      default: () => ({})
    }
  },

  data() {
    return {
      dialogVisible: this.visible,
      // title: '',
      type: 'add', // 弹框类型 add（新增），edit（编辑），view（查看）
      showCommodity: true, // 商品列表展示
      loading: false,
      btnLoading: false,
      tableLoading: false,
      params: {
        applicableSystem: undefined, // 适用系统
        applicableType: undefined, // 适用对象
        name: undefined, // 目录名称
        id: undefined, // 目录名称
        parentIds: [], // 上级目录
        subtitle: undefined, // 目录副标题
        relaCommodityIdString: undefined, // 设置排序
        pageNo: 1, // 页码
        pageSize: 10 // 每页行数
      },
      acceptList: '.jpg, .jpeg, .png, .gif',
      isHandle: 1, // 1添加，2修改，3查看
      uploadList: [], // 图片
      tagSets: [], // 配置标签
      catalogOptions: [], // 目录树
      multipleSelection: [], // 选中数据
      commodityListData: [], // 表格数据
      total: 0,
      tableHeight: 450,
      searchParams: {
        name: undefined, // 产品名称
        orgId: undefined, // 产品归属组织
        pageNo: 1, // 页码
        pageSize: 10 // 每页行数
      },
      orgIdList: [],
      applicableSystemList: [], // 适用系统

      rules: {
        applicableSystem: [{ required: true, message: '请输入适用系统', trigger: 'blur' }],
        name: [{ required: true, message: '请输入目录名称', trigger: 'blur' }]
      },

      checkedNodes: []
    }
  },

  watch: {
    visible(nextValue) {
      this.dialogVisible = nextValue
    },

    dialogVisible(nextValue) {
      this.$emit('update:visible', nextValue)
    }
  },

  mounted() {
    // this.getDepartmentList()
    // this.getCatalogTree();
    this.getApplicableSystemList()
  },

  methods: {
    getRowKeys(row) {
      return row.id
    },

    // 过滤归属组织
    formatterorgId(row) {
      let txt = ''
      this.orgIdList.forEach((item) => {
        if (item.id === row.orgId) {
          txt = item.name
        }
      })
      // eslint-disable-next-line eqeqeq
      if (row.orgId == 1) {
        txt = '欧派集团'
      }
      return txt
    },

    // 过滤状态
    filterStatus(data) {
      let txt = ''
      switch (data) {
        case 'ENABLE':
          txt = '启用'
          break
        case 'DISABLE':
          txt = '停用'
          break
      }
      return txt
    },

    // 初始化数据
    async initData(data) {
      switch (data.type) {
        case 'add':
          // this.title = '新增';
          this.showCommodity = false
          break
        case 'edit':
          // this.title = '编辑';
          this.getCatalogDetail(data.id)
          break
        case 'view':
          // this.title = '查看';
          this.isHandle = 3
          this.getCatalogDetail(data.id)
          break
      }
      this.type = data.type
      // 获取表格数据
      // await this.getData(1)
      // this.dialogVisible = true;
    },

    // 标签配置
    configTag() {
      this.$refs.tagSelectRef.initData(this.tagSets)
    },

    // 保存标签
    saveTag(data) {
      this.tagSets = data
    },

    // 保存商品排序
    saveCommodity() {
      let ids = []
      this.multipleSelection.forEach((item) => {
        ids.push(item.id)
      })
      this.params.relaCommodityIdString = ids.join(',')
    },

    resetState() {
      Object.keys(this.params).forEach((key) => {
        if (key === 'parentIds') {
          this.params[key] = []
        } else if (key === 'pageNo') {
          this.params[key] = 1
        } else if (key === 'pageSize') {
          this.params[key] = 10
        } else {
          this.params[key] = undefined
        }
      })
      this.uploadList = []
      this.tagSets = []
      this.multipleSelection = []
      // this.toggleSelection()
      this.showCommodity = true
      this.isHandle = 1
      this.btnLoading = false
      this.loading = false
    },

    // 关闭
    handleClose() {
      this.resetState()
      this.$refs.tree.setCheckedKeys([])
      this.dialogVisible = false
    },

    // 图片移除
    onRemove(file) {
      let uid = Object.prototype.hasOwnProperty.call(file, 'uid') ? file.uid : ''
      let id = Object.prototype.hasOwnProperty.call(file, 'id') ? file.id : ''
      if (this.uploadList.length) {
        this.uploadList.forEach((item, index) => {
          if ((item['uid'] === uid && !!item['uid']) || (item['id'] === id && !!item['id'])) {
            this.uploadList.splice(index, 1)
          }
        })
      }
    },

    // 上传图片
    handlePicChange(file) {
      const self = this
      let push = false
      if (this.uploadList.length) {
        this.uploadList.forEach((item, index) => {
          if (item.uid === file.uid) {
            this.uploadList.slice(index, 1)
          } else {
            push = true
          }
        })
        if (push) {
          this.uploadList.push(file)
        }
      } else {
        this.uploadList.push(file)
      }
      this.params.productPictures = self.uploadList.map((e) => {
        return {
          suffix: e.suffix,
          name: e.name,
          path: e.path,
          uploadDt: e.uid,
          size: e.size,
          ossKey: e.ossKey,
          url: e.url
        }
      })
    },

    // 搜索
    toSearch() {
      this.getData(1)
    },

    // 处理翻页
    handleCurrentChange(val) {
      this.searchParams.pageNo = val
      this.getData(this.searchParams.pageNo)
    },

    // 单页数量控制
    handleSizeChange(val) {
      this.searchParams.pageSize = val
      this.getData(this.searchParams.pageNo)
    },

    getData(pageNo = 1) {
      this.searchParams.pageNo = pageNo
      this.getCommodity()
    },

    // 归属组织
    getDepartmentList() {
      getDepartmentListByConToPost({ departmentParentId: 1 })
        .then((res) => {
          if (res.status) {
            this.orgIdList = res.data
          }
        })
        .catch(() => {
          // console.log(e);
        })
    },

    // 适用系统
    getApplicableSystemList() {
      getApplicableSystem()
        .then((res) => {
          if (res.status) {
            this.applicableSystemList = res.data
          }
        })
        .catch(() => {
          // console.log(e);
        })
    },

    // 查询目录树
    getCatalogTree() {
      catalogTree({ parentId: this.rootId })
        .then((res) => {
          if (res.status) {
            this.catalogOptions = res.data
          }
        })
        .catch(() => {
          // console.log(e);
        })
    },

    // 获取数据
    getCommodity() {
      this.tableLoading = true
      // eslint-disable-next-line no-unused-vars
      for (const key in this.searchParams) {
        if (this.searchParams[key] === '') {
          this.searchParams[key] = undefined
        }
      }
      getCommodityPages(this.searchParams)
        .then((res) => {
          let data = []
          if (res && res.data && res.data.records && res.data.records.length) {
            data = res.data.records
          }
          this.total = Number(res && res.data && res.data.total) || 0
          this.commodityListData = data
          this.tableLoading = false
        })
        .catch(() => {
          // console.log(e);
        })
    },

    // 获取目录详情
    getCatalogDetail(id) {
      catalogDetail({ id }).then((res) => {
        if (res.status) {
          let data = res.data
          Object.keys(this.params).forEach((key) => {
            if (key === 'pageNo' || key === 'pageSize') {
              // nothing
            } else if (key === 'relaCommodityIdString') {
              this.params[key] = data.relaCommodityIds
            } else if (key === 'parentIds') {
              this.params[key] = data.parentIds.slice(data.parentIds.indexOf(this.rootId))
            } else if (data[key]) {
              this.params[key] = data[key]
            }
          })
          this.uploadList = Array.isArray(data.pictures) ? data.pictures : []
          this.tagSets = Array.isArray(data.tagSets) ? data.tagSets : []
          // this.multipleSelection = Array.isArray(data.relaCommodity) ? data.relaCommodity : []
          // this.toggleSelection()
        }
      })
    },
    // 初始化已经选中数据
    toggleSelection() {
      if (this.multipleSelection.length > 0) {
        this.multipleSelection.forEach((row) => {
          this.$nextTick(() => {
            this.$refs.tableRef.toggleRowSelection(row)
          })
        })
      } else {
        this.$nextTick(() => {
          this.$refs.tableRef.clearSelection()
        })
      }
    },

    // 选择数据
    handleSelectionChange(val) {
      this.multipleSelection = val
    },

    // 删除标签
    closeTag(index) {
      let row = this.multipleSelection.splice(index, 1)
      this.commodityListData.forEach((item) => {
        if (item.id === row[0].id) {
          this.$refs.tableRef.toggleRowSelection(item, false)
        }
      })
    },

    save() {
      this.$refs.paramsRef.validate((valid) => {
        if (valid) {
          let tagSets = this.tagSets.map((item) => {
            return {
              tagCode: item.tagCode,
              valueCode: item.valueCode
            }
          })
          let ids = this.params.relaCommodityIdString ? this.params.relaCommodityIdString.split(',') : []
          // this.multipleSelection.forEach(item => {
          //   ids.push(item.id)
          // })
          let parentId = this.params.parentIds[this.params.parentIds.length - 1]
          let param = {
            id: this.params.id,
            applicableSystem: this.params.applicableSystem,
            name: this.params.name,
            subtitle: this.params.subtitle ? this.params.subtitle : '',
            relaCommodityIds: ids.length > 0 ? ids : undefined,
            pictures: this.uploadList,
            parentId,
            tagSets
          }
          this.btnLoading = true
          if (this.type === 'add') {
            catalogCreate(param).then((res) => {
              if (res.status) {
                this.$message.success('新增成功')
                this.$refs.tree.refresh()
                this.handleClose()
              }
            })
          } else {
            catalogModify(param).then((res) => {
              if (res.status) {
                this.$message.success('编辑成功')
                this.$refs.tree.refresh()
                this.handleClose()
              }
            })
          }
        }
      })
    },

    onTreeChcekChange(checkedNodes) {
      this.checkedNodes = checkedNodes
      if (checkedNodes.length > 0) {
        const [{ value }] = checkedNodes
        this.initData({ type: 'view', id: value })
      }
    },

    onTreeOperate(checkedNodes, type) {
      const [checkedNode] = checkedNodes
      const { value } = checkedNode
      const handleMap = {
        edit: () => this.initData({ type, id: value }),
        delete: () => this.deleteTree(checkedNode),
        add: () => {
          this.resetState()
          this.initData({ type })
          this.params.parentIds = this.$refs.tree.findNodeParentList(value)
          this.params.applicableSystem = this.applicableSystem
        }
      }

      handleMap[type]()
    },

    deleteTree({ label, value }) {
      this.$confirm(`本次操作将删除${label}及其所有下级目录，请确认是否继续？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        catalogDelete({ id: value }).then((res) => {
          if (res.status) {
            this.$refs.tree.refresh()
            this.$message({
              type: 'success',
              message: '删除成功!'
            })
          }
        })
      })
    },

    onTreeChange(treeData) {
      this.catalogOptions = treeData
    }
  }
}
</script>

<style lang="postcss">
.op-menu-select {
  display: flex;

  .op-menu-select-tree {
    flex-shrink: 0;
  }

  .op-menu-select-form {
    flex: 1;
  }

  .el-table__empty-text {
    margin: 0 auto;
    text-align: center;
  }

  .text-align {
    text-align: center;
  }
}
</style>
