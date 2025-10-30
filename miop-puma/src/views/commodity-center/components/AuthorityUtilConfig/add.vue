<template>
  <el-dialog :title="title" :visible.sync="dialogVisible" width="900px" v-el-drag-dialog :close-on-click-modal="false"
    @close="handleClose">

    <el-form :model="catalog" ref="catalog" label-width="100px" class="demo-ruleForm">
      <el-row>
        <el-col :span="12">
          <el-form-item label="ID" prop="id">
            <el-input width="30%" type="code" v-model.number="catalog.id" autocomplete="off"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="父目录ID" prop="parentId">
            <el-input width="30%" :disabled="true" type="code" v-model.number="catalog.parentId"
              autocomplete="off"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="适用系统" prop="applicableSystem">
            <el-select v-model="catalog.applicableSystem" class="w-full">
              <el-option v-for="item in applicableSystemList" :key="item.value" :label="item.label" :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="适用类型" prop="applicableType">
            <el-select v-model="catalog.applicableType" class="w-full">
              <el-option v-for="item in applicableTypeList" :key="item.value" :label="item.label" :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="目录名称" prop="name" :rules="[{ required: true, message: '目录名称不能为空' }]">
            <el-input type="name" v-model="catalog.name" autocomplete="off"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="子标题" prop="subtitle">
            <el-input type="name" v-model="catalog.subtitle" autocomplete="off"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="层级" prop="level">
            <el-input type="level" v-model.number="catalog.level" autocomplete="off"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="排序" prop="name">
            <el-input type="sort" v-model.number="catalog.sort" autocomplete="off"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="attributeName" label="属性名称" width="100">
            </el-table-column>
            <el-table-column prop="attributeCode" label="属性编码" width="100">
            </el-table-column>
            <el-table-column prop="relationship" label="关联关系" width="95">
              <template slot-scope="scope">
                <el-select v-model="scope.row.relationship" placeholder="请选择">
                  <el-option v-for="item in conditionOptions" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
              </template>

            </el-table-column>
            <el-table-column prop="attributeOptions" label="属性值" width="180">
              <template slot-scope="scope">
                <el-select v-model="scope.row.attributeValues" clearable multiple class="w-full"
                  @change="changeOptions(scope.row)" v-if="scope.row.attributeCode == 'categoryId'">
                  <el-option v-for="item in categoryList" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-select v-model="scope.row.attributeValues" clearable multiple class="w-full"
                  @change="changeOptions(scope.row)" v-if="scope.row.attributeCode == 'brand'">
                  <el-option v-for="item in brands" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-select v-model="scope.row.attributeValues" clearable multiple class="w-full"
                  @change="changeOptions(scope.row)" v-if="scope.row.attributeCode == 'category'">
                  <el-option v-for="item in categorys" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-select v-model="scope.row.attributeValues" filterable clearable multiple class="w-full"
                  @change="changeOptions(scope.row)" v-if="scope.row.attributeCode == 'channel'">
                  <el-option v-for="item in channels" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-select v-model="scope.row.attributeValues" filterable clearable multiple class="w-full"
                  @change="changeOptions(scope.row)" v-if="scope.row.attributeCode == 'marketClassify'">
                  <el-option v-for="item in marketClassifies" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="attributeValue" label="-">
              <template slot-scope="scope">
                <el-input type="textarea" @change="changeInput(scope.row)" :rows="scope.row.rowHigh" v-model="scope.row.attributeValue" placeholder="请输入内容"></el-input>
              </template>
            </el-table-column>
            <el-form-item>
              <el-button type="primary" @click="toJson">生成JSON</el-button>
              <el-button>取消</el-button>
            </el-form-item>
          </el-table>
        </el-col>
      </el-row>
      <el-row>
        <el-container>
          <el-main>
            <el-button>重置</el-button>
            <el-button type="primary" @click="toJson">生成JSON</el-button>
          </el-main>
        </el-container>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="用户ID" prop="param">
            <el-input type="textarea" v-model="catalog.param"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="匹配条件" prop="queryCondition">
            <el-input type="textarea" :rows="10" v-model="catalog.queryCondition"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>
    <template v-if="data"> </template>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import commodityCenterApi from '@/api/commodityCenter'
export default {
  components: {

  },
  props: {
    title: String,
    data: Object
  },
  setup(props) {

  },
  data() {
    return {
      dialogVisible: false,
      catalog: {
        id: null,
        parentId: "",
        applicableSystem: 'OPML',
        applicableType: 'commodity',
        name: '',
        subtitle: '',
        inputType: 'TEXT',
        attributeCategory: 'STANDARD',
        datasourceSystem: '',
        datasourceCode: '',
        customOptions: '',
        sort: '',
        level: '',
        param: '',
        queryCondition: '',
      },
      applicableSystemList: [{ value: "OPML", label: "OPML" }],
      applicableTypeList: [{ value: "commodity", label: "commodity" }],
      uniqueKeyTypeList: [],
      tableData: [{
        attributeName: '产品分类',
        attributeCode: 'categoryId',
        relationship: 'EQ',
        attributeValues: [],
        attributeValue: "",
        rowHigh: 1,
      },
      {
        attributeName: '一级目录',
        attributeCode: 'classify1',
        relationship: 'EQ',
        attributeValues: [],
        attributeValue: "",
        rowHigh: 5,
      },
      {
        attributeName: '品牌',
        attributeCode: 'brand',
        relationship: 'EQ',
        attributeValues: [],
        attributeValue: "",
        rowHigh: 1,
      }, {
        attributeName: '品类',
        attributeCode: 'category',
        relationship: 'EQ',
        attributeValues: [],
        attributeValue: "",
        rowHigh: 1,
      }, {
        attributeName: '渠道编码',
        attributeCode: 'channel',
        relationship: 'EQ',
        attributeValues: [],
        attributeValue: "",
        rowHigh: 1,
      },
      {
        attributeName: '事业线',
        attributeCode: 'marketClassify',
        relationship: 'EQ',
        attributeValues: [],
        attributeValue: "",
        rowHigh: 1,
      }],
      conditionOptions: [{
        value: 'EQ',
        label: '等于'
      }, {
        value: 'IN',
        label: '介于'
      }],
      categoryList: [],
      brands: [],
      categorys: [],
      channels: [],
      marketClassifies: [],
    }
  },
  computed: {

  },
  created() {
    //this.title = this.title

    if (this.data.id) {
      //渲染数据
      this.getCatalogById(this.data.id);
    } else {
      this.catalog.parentId = this.data.parentId;
      //重置参数
      this.catalog.applicableSystem = "OPML"
      this.catalog.applicableType = "commodity";
    }
    this.dialogVisible = true;
    this.initOptions()
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      //提交目录
      if (this.catalog.id) {
        commodityCenterApi.updateCatalog(this.catalog);
      }else{
        commodityCenterApi.createCatalog(this.catalog);
      }
      this.dialogVisible = false
      this.$emit('close')
    },
    resetForm() {

    },
    initOptions() {
      commodityCenterApi.getCategoryList({ pageSize: 100 }).then((res) => {
        this.categoryList = res.map((item) => ({
          label: item.name,
          value: item.id,
        }))
      }),
        commodityCenterApi.getMarketClassifyList().then((res) => {
          this.marketClassifies = res.map((item) => ({
            label: item.marketClassifyName,
            value: item.marketClassifyCode,
          }))
        }),
        commodityCenterApi.systemData().then((res) => {
          this.brands = res.brands.map((item) => ({
            label: item.name,
            value: item.value,
          }));
          this.categorys = res.categorys.map((item) => ({
            label: item.name,
            value: item.value,
          }));
          this.channels = res.channels.map((item) => ({
            label: item.name,
            value: item.value,
          }));
        })
    },
    changeOptions(row) {
      console.log(row);
      if (row.attributeValues != null) {
        if(row.attributeValues.length == 0){
          row.attributeValue = "";
        }
        if(row.attributeValues.length > 0){
          row.attributeValue = row.attributeValues.join();
        }
        if(row.attributeValues.length > 1){
          row.relationship = "IN";
        }else{
          row.relationship = "EQ";
        }
      }
    },
    changeInput(row) {
      console.log(row);
      if(row.attributeCode != "classify1"){
        return;
      }
      if(row.attributeValue.includes(",")){
        row.relationship = "IN";
      }else{
        row.relationship = "EQ";
      }
    },
    toJson() {
      var tableDataList = this.tableData;
      var turnList = [];
      turnList = tableDataList.filter((item) => item.attributeValue != '').map((item) => ({
        attributeCode: item.attributeCode,
        attributeValue: item.attributeValue,
        //attributeValue: item.attributeValue instanceof Array ? item.attributeValue.join() : item.attributeValue,
        relationship: item.relationship,
      }));
      if (this.catalog.queryCondition) {
        this.catalog.queryCondition = this.catalog.queryCondition + "&" + JSON.stringify(turnList);
      } else {
        this.catalog.queryCondition = JSON.stringify(turnList);
      }

    },
    getCatalogById(id) {
      commodityCenterApi.getCatalog(id).then((res) => {
        Object.keys(this.catalog).forEach((key) => {
          this.catalog[key] = res[key]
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
      commodityCenterApi.addValueTag(params).then(() => {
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
      commodityCenterApi.modifyValueTag(params).then(() => {
        this.$message.success('编辑标签值成功')
        this.search()
      })
    },
  },
}
</script>
