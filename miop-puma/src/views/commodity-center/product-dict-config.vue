<template>
  <div>
    <div style="color: crimson">注：只有叶子节点，也就是没有子节点的字典才能显示删除节点以及被删除</div>
    <el-tree
      :data="menus"
      node-key="id"
      :default-expanded-keys="expandedKey"
      :props="defaultProps"
      @node-click="handleNodeClick"
      :expand-on-click-node="false"
    >
      <span class="custom-tree-node" slot-scope="{ node, data }">
        <span v-if="data.level > 0">{{ node.label }}({{ data.code }}) </span>
        <span>
          <el-button v-if="data.level < 2" type="text" size="mini" @click="() => append(data)" style="color: green">
            添加节点
          </el-button>
          <el-button v-if="data.level > 0" type="text" size="mini" @click="() => edit(data)"> 编辑节点 </el-button>
          <el-button
            v-if="(data.level > 0) & (data.children == null)"
            type="text"
            size="mini"
            @click="() => remove(node, data)"
            style="color: red"
          >
            删除节点
          </el-button>
        </span>
      </span>
    </el-tree>
    <el-dialog title="添加节点" :visible.sync="dialogVisible" width="30%" :before-close="handleClose">
      <el-form :model="dict" ref="dict" label-width="100px" class="demo-ruleForm">
        <el-form-item label="ID" prop="id">
          <el-input type="code" v-model.number="dict.id" autocomplete="off" :disabled="dialogType == 'edit'"></el-input>
        </el-form-item>
        <el-form-item label="字典编码" prop="code" :rules="[{ required: true, message: '字典编码不能为空' }]">
          <el-input type="code" v-model.number="dict.code" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="字典名称" prop="name" :rules="[{ required: true, message: '字典名称不能为空' }]">
          <el-input type="name" v-model.number="dict.name" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="排序" prop="name" :rules="[{ required: true, message: '排序不能为空' }]">
          <el-input type="sort" v-model.number="dict.sort" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitData">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import commodityCenterApi from '@/api/commodityCenter.js'
export default {
  components: {},
  data() {
    return {
      dialogType: '', //edit,add
      dict: {
        id: '',
        code: '',
        name: '',
        sort: 0,
        level: null,
        parentId: '',
      },
      menus: [],
      expandedKey: ['0'],
      dialogVisible: false,
      defaultProps: {
        label: 'name',
        children: 'children',
      },
    }
  },
  created() {
    this.getMenues()
  },
  methods: {
    // 获取数据列表
    getMenues() {
      this.loading = true
      commodityCenterApi
        .listByParentId({ id: '0' })
        .then((res) => {
          this.loading = false
          this.menus = res || []
        })
        .catch(() => {
          this.loading = false
        })
    },
    handleNodeClick() {},
    handleClose() {},

    append(data) {
      this.resetForm()
      this.dialogType = 'add'
      this.dialogVisible = true
      this.dict.parentId = '' + data.id
      this.dict.level = data.level + 1
      console.log('append', data)
    },
    edit(data) {
      this.resetForm(data)
      this.dialogType = 'edit'
      this.dialogVisible = true
      this.dict.parentId = '' + data.parentId
      this.dict.level = data.level
      console.log('append', data)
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
