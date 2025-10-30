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
                <el-form-item class="mt-3" label="产品分类">
                <el-select v-model="item.categoryId" clearable multiple class="w-full"
                  @change="changeOptions(item.categoryId)">
                  <el-option v-for="item in categoryList" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.categoryIds" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
              </el-form-item>
              <!-- <el-form-item class="mt-3" label="一级目录">
                <el-input type="name" v-model="item.classify1" autocomplete="off" placeholder="多个之间使用英文逗号隔开"></el-input>
              </el-form-item> -->
              <el-form-item class="mt-3" label="一级目录">
                <el-select v-model="item.classify1" clearable multiple class="w-full">
                  <el-option v-for="item in classify1s" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.classify1s" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
              </el-form-item>
              <el-form-item class="mt-3" label="品牌">
                <el-select v-model="item.brand" clearable multiple class="w-full"
                  @change="changeOptions(item.brand)" >
                  <el-option v-for="item in brands" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.brands" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
              </el-form-item>
              <el-form-item class="mt-3" label="品类">
                <el-select v-model="item.category" clearable multiple class="w-full"
                  @change="changeOptions(item.category)" >
                  <el-option v-for="item in categorys" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.categories" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
              </el-form-item>
              <el-form-item class="mt-3" label="渠道">
                <el-select v-model="item.channel" filterable clearable multiple class="w-full"
                  @change="changeOptions(item.channel)" >
                  <el-option v-for="item in channels" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.channels" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
              </el-form-item>
              <el-form-item class="mt-3" label="事业线">
                <el-select v-model="item.marketClassify" filterable clearable multiple class="w-full"
                  @change="changeOptions(item.marketClassify)" >
                  <el-option v-for="item in marketClassifies" :key="item.value" :label="item.label" :value="item.value">
                  </el-option>
                </el-select>
                <el-input type="sort" v-model="item.marketClassifies" autocomplete="off" v-show="manualInput" placeholder="手动输入"></el-input>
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
      allPermission: false,
      manualInput: false,
      conditionOptions: [],
      classify1s: [],
      categoryList: [],
      brands: [],
      categorys: [],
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
    //this.title = this.title
    console.log(this.data);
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
          const conditionArr = [];
          var conditionStr = "";
          console.log(', DDDDD', JSON.stringify(this.conditionOptions));
          this.conditionOptions.forEach(conditionOption => {
            console.log(conditionOption);
              var conditionItemArr = [];
              if(this.manualInput) {
                if(conditionOption.categoryIds && conditionOption.categoryIds.length > 0) {
                conditionItemArr.push({
                  attributeCode: 'categoryId',
                  attributeValue: conditionOption.categoryIds,
                  relationship: 'IN',
                });
                }
                if(conditionOption.brands && conditionOption.brands > 0) {
                  conditionItemArr.push({
                    attributeCode: 'brand',
                    attributeValue: conditionOption.brands,
                    relationship: 'IN',
                  });
                }
                if(conditionOption.categories && conditionOption.categories.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'category',
                    attributeValue: conditionOption.categories,
                    relationship: 'IN',
                  });
                }
                if(conditionOption.channels && conditionOption.channels.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'channel',
                    attributeValue: conditionOption.channels,
                    relationship: 'IN',
                  });
                }
                if(conditionOption.classify1s && conditionOption.classify1s.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'classify1',
                    attributeValue: conditionOption.classify1s,
                    relationship: 'IN',
                  });
                }
                if(conditionOption.marketClassifies && conditionOption.marketClassifies.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'marketClassify',
                    attributeValue: conditionOption.marketClassifies,
                    relationship: 'IN',
                  });
                }
              } else {
                if(conditionOption.categoryId && conditionOption.categoryId.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'categoryId',
                    //attributeValue: item.attributeValue,
                    attributeValue: conditionOption.categoryId instanceof Array ? conditionOption.categoryId.join(",") : conditionOption.categoryId,
                    relationship: 'IN',
                  });
                }
                if(conditionOption.brand && conditionOption.brand.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'brand',
                    //attributeValue: item.attributeValue,
                    attributeValue: conditionOption.brand instanceof Array ? conditionOption.brand.join(",") : conditionOption.brand,
                    relationship: 'IN',
                  });
                }
                if(conditionOption.category && conditionOption.category.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'category',
                    //attributeValue: item.attributeValue,
                    attributeValue: conditionOption.category instanceof Array ? conditionOption.category.join(",") : conditionOption.category,
                    relationship: 'IN',
                  });
                }
                if(conditionOption.channel && conditionOption.channel.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'channel',
                    //attributeValue: item.attributeValue,
                    attributeValue: conditionOption.channel instanceof Array ? conditionOption.channel.join(",") : conditionOption.channel,
                    relationship: 'IN',
                  });
                }
                if(conditionOption.classify1 && conditionOption.classify1.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'classify1',
                    //attributeValue: item.attributeValue,
                    attributeValue: conditionOption.classify1 instanceof Array ? conditionOption.classify1.join(",") : conditionOption.classify1,
                    relationship: 'IN',
                  });
                }
                if(conditionOption.marketClassify && conditionOption.marketClassify.length > 0) {
                  conditionItemArr.push({
                    attributeCode: 'marketClassify',
                    //attributeValue: item.attributeValue,
                    attributeValue: conditionOption.marketClassify instanceof Array ? conditionOption.marketClassify.join(",") : conditionOption.marketClassify,
                    relationship: 'IN',
                  });
                }
              }
              console.log(conditionItemArr);
              if(conditionItemArr.length == 0) {
                this.$message.info('至少输入一个权限配置项!')
                return
              }
              conditionStr += (JSON.stringify(conditionItemArr) + "&");
              console.log(conditionStr);

          })
          this.catalog.queryCondition = conditionStr.slice(0, -1);
        }
      }
      // if (this.catalog.id) {
      //   commodityCenterApi.updateCatalog(this.catalog);
      // }else{
      //   commodityCenterApi.createCatalog(this.catalog);
      // }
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
        }),
        commodityCenterApi.getAttributeDataList({ attributeId: "1375324242605916162" }).then((res) => {
          this.classify1s = res.dataList.records.map((item) => ({
            label: item.displayName,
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
      console.log();
      if(!catalog.queryCondition || catalog.queryCondition.trim().length <= 0) {
        this.conditionOptions = [{}];
      }else{
        console.log(catalog.queryCondition);
        if("[]" == catalog.queryCondition) {
          this.allPermission = true;
          return;
        }
        const conditions = catalog.queryCondition.split("&");
        console.log(conditions);
        if(conditions) {
          conditions.forEach(element => {

            const jsonObj = JSON.parse(element);
            const conditionOption = {};
            jsonObj.forEach(conditionItem => {
              const attributeCode = conditionItem.attributeCode;
              if("categoryId" == attributeCode) {
                conditionOption.categoryIds = conditionItem.attributeValue;
                conditionOption.categoryId = conditionItem.attributeValue.split(",");
              }
              if("brand" == attributeCode) {
                conditionOption.brands = conditionItem.attributeValue;
                conditionOption.brand = conditionItem.attributeValue.split(",");
              }
              if("category" == attributeCode) {
                conditionOption.categories = conditionItem.attributeValue;
                conditionOption.category = conditionItem.attributeValue.split(",");
              }
              if("channel" == attributeCode) {
                conditionOption.channels = conditionItem.attributeValue;
                conditionOption.channel = conditionItem.attributeValue.split(",");
              }
              if("classify1" == attributeCode) {
                //conditionOption.classify1 = conditionItem.attributeValue
                conditionOption.classify1s = conditionItem.attributeValue;
                conditionOption.classify1 = conditionItem.attributeValue.split(",");
              }
              if("marketClassify" == attributeCode) {
                conditionOption.marketClassifies = conditionItem.attributeValue;
                conditionOption.marketClassify = conditionItem.attributeValue.split(",");
              }
            });
            console.log('========',conditionOption);

            this.conditionOptions.push(conditionOption);
            // this.conditionOptions = this.conditionOptions.concat([conditionOption])
          });
        }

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
