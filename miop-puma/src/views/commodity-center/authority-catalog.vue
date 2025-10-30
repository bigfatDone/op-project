<template>
  <div>
    <el-tree :data="menus" node-key="id" :default-expanded-keys="expandedKey" :props="defaultProps"
      @node-click="handleNodeClick" :expand-on-click-node="false">
      <span class="custom-tree-node" slot-scope="{ node, data }">
        <span>{{ node.label }}</span>
        <span>
          <el-button type="text" size="mini" @click="() => append(data)" style="color: green">
            添加节点
          </el-button>
          <el-button type="text" size="mini" @click="() => edit(data)"> 编辑节点 </el-button>
          <el-button type="text" size="mini" @click="() => remove(node, data)" style="color: red">
            删除节点
          </el-button>
        </span>
      </span>
    </el-tree>
    
  </div>
</template>
<script>
import commodityCenterApi from '@/api/commodityCenter.js'
import tagManageApi from '@/api/tagManage.js'
import AuthorityUtilConfig from './components/AuthorityUtilConfig'
export default {
  components: {
    //AuthorityUtilConfig
  },
  data() {
    return {
      dialogType: '', //edit,add
      dict: {
        id: '',
        applicableSystem: 'OPML',
        applicableType: 'commodity',
        marketClassifyList: [],
        name: '',
        sort: 0,
        level: null,
        subtitle: '',
        param: '',
        queryCondition: '',
        parentId: '',
      },
      menus: [],
      expandedKey: ['0'],
      dialogVisible: false,
      defaultProps: {
        label: 'label',
        children: 'children',
      },
      appCodeList: [],
    }
  },
  created() {
    this.getMenues()
  },
  methods: {
    // 获取数据列表
    getMenues() {
      this.loading = true
      //获取 产商品中心数据权限 目录ID
      commodityCenterApi.getAuthorityCatalogId().then((res) => {
        commodityCenterApi.listCatalogByParentId({ parentId: res })
          .then((res) => {
            this.loading = false
            this.menus = res || []
          })
          .catch(() => {
            this.loading = false
          })
      })
      tagManageApi.getSysPlatform().then((res) => {
        this.appCodeList = res.map((item) => ({ label: item.appName, value: item.appCode }))
      })
    },
    handleNodeClick() { },
    handleClose() { },

    append(data) {
      AuthorityUtilConfig({
        title: "新增目录",
        data: { id: null, parentId: data.value },
      }).then((form) => {
        const params = this.handleParams(form)
        commodityCenterApi.createDefinition(params).then((res) => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(data) {
      AuthorityUtilConfig({
        title: "编辑目录",
        data: { id: data.value, parentId: null},
      }).then((form) => {
        const params = this.handleParams(form)
        commodityCenterApi.createDefinition(params).then((res) => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    resetForm(data) {
      this.dict.id = data ? data.id : ''
      this.dict.code = data ? data.code : ''
      this.dict.name = data ? data.name : ''
      this.dict.sort = data ? data.sort : 0
    },
    submitData() {
      if (this.dialogType == 'add') {
        this.addCategory()
      }
      if (this.dialogType == 'edit') {
        this.editCategory()
      }
    },
    //添加三级分类
    addCategory() {
      console.log('提交的三级分类数据', this.dict)
      this.loading = true
      commodityCenterApi
        .createDict(this.dict)
        .then((res) => {
          this.$message({
            message: '菜单保存成功',
            type: 'success',
          })
          //关闭对话框
          this.dialogVisible = false
          this.loading = false
          //刷新出新的菜单
          this.getMenues()
          //设置需要默认展开的菜单
          this.expandedKey = [this.dict.parentId]
        })
        .catch(() => {
          this.loading = false
        })
    },
    //修改三级分类数据
    editCategory() {
      var { catId, name, icon, productUnit } = this.category

      this.$http({
        url: this.$http.adornUrl('/product/category/update'),
        method: 'post',
        data: this.$http.adornData({ catId, name, icon, productUnit }, false),
      }).then(({ data }) => {
        this.$message({
          message: '菜单修改成功',
          type: 'success',
        })
        //关闭对话框
        this.dialogVisible = false
        //刷新出新的菜单
        this.getMenues()
        //设置需要默认展开的菜单
        this.expandedKey = [this.category.parentCid]
      })
    },

    remove(node, data) {
      this.$confirm(`是否删除${data.name}`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          var ids = [data.id]
          commodityCenterApi
            .deleteDictByIds(ids)
            .then((res) => {
              this.$message({
                type: 'success',
                message: '删除成功!',
              })
              this.getMenues()
              this.expandedKey = [node.data.parentId]
            })
            .catch(() => {
              this.loading = false
            })
        })
        .catch(() => {
          console.log(node)
        })
    },
  },
}
</script>
