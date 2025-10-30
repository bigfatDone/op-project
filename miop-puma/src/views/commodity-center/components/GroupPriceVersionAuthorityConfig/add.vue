<template>
  <el-dialog :title="title" :visible.sync="dialogVisible" width="900px" v-el-drag-dialog :close-on-click-modal="false"
    @close="handleClose">
    <SchemaForm ref="schemaForm" v-model="catalog" :formConfig="formConfig">
    <!-- <el-form :model="catalog" ref="catalog" label-width="100px" class="demo-ruleForm"> -->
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
          <el-form-item label="权限名称" prop="name" placeholder="最好填入用户名称工号，方便搜索" :rules="[{ required: true, message: '权限名称不能为空' }]">
            <el-input type="name" v-model="catalog.name" autocomplete="off"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="备注" prop="subtitle">
            <el-input type="name" v-model="catalog.subtitle" autocomplete="off" placeholder="最好填入用户名称工号，方便搜索"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="排序" prop="name">
            <el-input type="sort" v-model.number="catalog.sort" autocomplete="off"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-divider>权限配置部分</el-divider>
      <el-row>
        <el-col :span="24">
          <el-form-item label="用户工号" prop="param" :rules="[{ required: true, message: '用户工号不能为空' }]">
            <el-input type="textarea" placeholder="输入用户工号，大写，多个之间使用英文逗号,隔开" v-model="catalog.param"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row align="right">
        <el-checkbox v-model="allPermission" @change="allPermissionChange">所有权限（该选项优先级最高，勾选则代表用户拥有所有操作权限）</el-checkbox>
        <el-button @click="resetPermission">重置权限</el-button>
      </el-row>
      <el-row align="right">
        <el-checkbox v-model="manualInput">手动输入</el-checkbox>
      </el-row>
      <div v-for="(item, index) in conditionOptions" :key="index + 1" v-show="!allPermission">
              <el-form-item class="mt-3" label="集团价格版本">
                <el-select v-model="item.groupPriceVersionIds" clearable multiple class="w-full">
                  <el-option v-for="item in groupPriceVersionList" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.groupPriceVersionIdStr" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
              </el-form-item>
              <el-form-item class="mt-3" label="产品分类">
                <el-select v-model="item.productCategoryIds" clearable multiple class="w-full"
                  @change="changeOptions(item.productCategoryIds)">
                  <el-option v-for="item in productCategoryList" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.productCategoryIdStr" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
              </el-form-item>
              <el-form-item class="mt-3" label="渠道">
                <el-select v-model="item.channels" filterable clearable multiple class="w-full"
                  @change="changeOptions(item.channel)" >
                  <el-option v-for="item in channels" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.channelStr" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
              </el-form-item>
              <el-form-item class="mt-3" label="事业线">
                <el-select v-model="item.marketClassifies" filterable clearable multiple class="w-full"
                  @change="changeOptions(item.marketClassify)" >
                  <el-option v-for="item in marketClassifies" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.marketClassifyStr" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
              </el-form-item>

              <el-form-item class="mt-3" label="操作">
                <el-button icon="el-icon-check" @click="newConditionOption()">添加一个权限配置</el-button>
                <el-button type="primary" icon="el-icon-close" @click="destroyConditionOption(index)">删除当前权限配置</el-button>
              </el-form-item>
            </div>
          </SchemaForm>
    <!-- </el-form> -->
    <template v-if="data"> </template>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import commodityCenterApi from '@/api/commodityCenter'
import SchemaForm from '@/components/form/SchemaForm'
export default {
  components: {
    SchemaForm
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
      allPermission: false,
      manualInput: false,
      conditionOptions: [],
      groupPriceVersionList: [],
      classify1s: [],
      productCategoryList: [],
      channels: [],
      marketClassifies: [],
      configTypeList:[],
    }
  },
  computed: {
    formConfig({ configTypeList }) {
      return {
        labelWidth: '80px',
        formItemList: [
          [

          ],
        ],
      }
    },
  },
  created() {
    if (this.data.id) {
      //渲染数据
      this.setCatalog(this.data);
    } else {
      this.catalog.parentId = this.data.parentId;
      this.findMaxSortByParentId(this.data.parentId);
      this.conditionOptions.push({});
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
      //填充用户
      //填充权限配置
      if(this.allPermission) {
        this.catalog.queryCondition = "[]"
      }else {
        //读取配置填充到queryCondition
        if(!this.conditionOptions) {
          console.log(this.conditionOptions);
        }else {
          var authorityConfigs = [];
          this.conditionOptions.forEach(element => {
            var authorityConfig = {};
            if(this.manualInput) {
              if(element.groupPriceVersionIdStr) {
                authorityConfig.groupPriceVersionIds = element.groupPriceVersionIdStr.split(",");
              }
              if(element.productCategoryIdStr) {
                authorityConfig.productCategoryIds = element.productCategoryIdStr.split(",");
              }
              if(element.channelStr) {
                authorityConfig.channels = element.channelStr.split(",");
              }
              if(element.marketClassifyStr) {
                authorityConfig.marketClassifies = element.marketClassifyStr.split(",");
              }
            }else{
              if(element.groupPriceVersionIds && element.groupPriceVersionIds.length > 0) {
                authorityConfig.groupPriceVersionIds = element.groupPriceVersionIds;
              }
              if(element.productCategoryIds && element.productCategoryIds.length > 0) {
                authorityConfig.productCategoryIds = element.productCategoryIds;
              }
              if(element.channels && element.channels.length > 0) {
                authorityConfig.channels = element.channels;
              }
              if(element.marketClassifies && element.marketClassifies.length > 0) {
                authorityConfig.marketClassifies = element.marketClassifies;
              }
            }
            authorityConfigs.push(authorityConfig);
          });
          const conditionArr = [];
          var conditionStr = JSON.stringify(authorityConfigs);
          console.log(', FFF', JSON.stringify(authorityConfigs));
          this.catalog.queryCondition = conditionStr;
        }
      }
      this.$refs.schemaForm.validate().then(() => {
        this.$emit('returnValue', this.catalog)
        this.handleClose();
      }).catch((e) => {
          console.log(e)
        })

    },
    resetForm() {

    },
    initOptions() {
      //groupPriceVersionIds
      commodityCenterApi.getGroupPriceVersionList({}).then((res) => {
        this.groupPriceVersionList = res.map((item) => ({
          label: item.name,
          value: item.id,
        }))
      }),
      commodityCenterApi.getCategoryList({ pageSize: 100 }).then((res) => {
        this.productCategoryList = res.map((item) => ({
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
          this.channels = res.channels.map((item) => ({
            label: item.name,
            value: item.value,
          }));
        })
    },
    changeOptions(row) {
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
    allPermissionChange(allPermission) {
      if(!allPermission) {
        if (this.conditionOptions.length == 0) {
          this.conditionOptions.push({});
        }
      }
    },
    resetPermission() {
      this.allPermission = false
      this.conditionOptions = [{}];
    },
    destroyConditionOption(index) {
      if (this.conditionOptions.length == 1) {
        this.$message.info('至少保留一条记录!')
        return
      }
      this.conditionOptions.splice(index, 1)
    },
    newConditionOption() {
      this.conditionOptions.push({
        categoryId: '',
        brand: '',
        category: '',
        channel: '',
        classify1: '',
        marketClassify: ''
      })
    },
    setCatalog(catalog) {
      this.catalog = catalog;
      //填充选项属性
      var turnList = [];
      if(!catalog.queryCondition || catalog.queryCondition.trim().length <= 0) {
        this.conditionOptions = [{}];
      }else{
        var queryCondition = JSON.parse(catalog.queryCondition);
        console.log(JSON.parse(catalog.queryCondition));
        if("[]" == catalog.queryCondition) {
          this.allPermission = true;
          return;
        }
        console.log(queryCondition);
        this.conditionOptions = queryCondition.map((item) => ({
            groupPriceVersionIds: item.groupPriceVersionIds,
            productCategoryIds: item.productCategoryIds,
            channels: item.channels,
            marketClassifies: item.marketClassifies,

            groupPriceVersionIdStr: item.groupPriceVersionIds ? item.groupPriceVersionIds.join(",") : "",
            productCategoryIdStr: item.productCategoryIds ? item.productCategoryIds.join(",") : "",
            channelStr: item.channels ? item.channels.join(",") : "",
            marketClassifyStr: item.marketClassifies ? item.marketClassifies.join(",") : "",
          }));
          console.log(', conditionOptions', JSON.stringify(this.conditionOptions));
      }
    },
    findMaxSortByParentId(parentId) {
      this.loading = true
      commodityCenterApi
        .findMaxSortByParentId({ parentId: parentId })
        .then((res) => {
          this.loading = false
          this.catalog.sort = (res || 0) + 1;
        })
        .catch(() => {
          this.loading = false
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
