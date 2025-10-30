<template>
  <el-dialog
    width="1040px"
    top="8vh"
    title="设置下拉选项"
    :visible="dialogVisible"
    :before-close="handleClose"
    :close-on-click-modal="false"
    append-to-body
  >
    <el-form
      ref="addForm"
      style="min-height: 300px; width: 940px"
      :model="tableList"
      :inline="true"
      data-vv-scope="editSearchSeleList"
    >
      <ht-form-item label="字段名称" label-width="140px">
        <div class="ht">{{ fieldName }}</div>
      </ht-form-item>
      <ht-form-item label="字段描述" label-width="140px">
        <div class="ht">{{ fieldDesc }}</div>
      </ht-form-item>
      <el-row>
        <el-col :span="12">
          <ht-form-item label="选择类型" label-width="140px">
            <ht-radio
              v-model="tableList.seleType"
              :options="[
                { key: 0, value: '单选' },
                { key: 1, value: '多选' }
              ]"
            />
          </ht-form-item>
        </el-col>
        <el-col :span="12">
          <ht-form-item
            label="是否拼接为字符串"
            label-width="140px"
            v-if="tableList.seleType"
          >
            <ht-radio
              v-model="tableList.isCont"
              :options="[
                { key: 1, value: '是' },
                { key: 0, value: '否' }
              ]"
            />
            <ht-input
              key="contSym"
              v-if="tableList.isCont"
              v-model="tableList.sym"
              class="shortInput"
              placeholder="拼接符号"
              validate="required"
            ></ht-input>
          </ht-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <ht-form-item label="是否默认选中" label-width="140px">
            <ht-radio
              v-model="tableList.choice"
              :options="[
                { key: 0, value: '否' },
                { key: 1, value: '是' },
                { key: 2, value: '脚本控制' }
              ]"
            />
            <el-button
              @click="setChoScript('choiceSc')"
              v-if="tableList.choice == 2"
              >脚本</el-button
            >
          </ht-form-item>
        </el-col>
        <el-col :span="12">
          <ht-form-item label="可否清除选项" label-width="140px">
            <ht-radio
              v-model="tableList.clearable"
              :options="[
                { key: 0, value: '否' },
                { key: 1, value: '是' }
              ]"
            />
          </ht-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <ht-form-item label="选项来源" label-width="140px">
            <ht-radio
              v-model="tableList.dataType"
              :options="[
                { key: 'FIX', value: '固定选项' },
                { key: 'DIC', value: '数据字典' },
                { key: 'SEA', value: '关联查询' },
                { key: 'SUB', value: '查询条件' }
              ]"
            />
          </ht-form-item>
        </el-col>
      </el-row>
      <ht-form-item
        key="usercenterDIC"
        label="选择数据字典"
        label-width="140px"
        v-if="tableList.dataType == 'DIC'"
      >
        <ht-select
          v-model="tableList.dicKey"
          :options="dicKeyOptions"
          filterable
          allow-create
          validate="required"
          class="ht"
        />
      </ht-form-item>
      <el-row key="condition" v-if="tableList.dataType == 'SUB'">
        <el-col :span="12">
          <ht-form-item label="选择查询条件" label-width="140px">
            <ht-select
              v-model="tableList.parKey"
              :options="parentOptions"
              validate="required"
              class="ht"
            />
          </ht-form-item>
        </el-col>
        <el-col :span="12">
          <ht-form-item label="父字段不上传" label-width="140px">
            <ht-radio
              v-model="tableList.isUpdate"
              :options="[
                { key: 0, value: '否' },
                { key: 1, value: '是' }
              ]"
            />
          </ht-form-item>
        </el-col>
        <el-col :span="12">
          <ht-form-item label="值属性名" label-width="140px">
            <ht-input
              v-model="tableList.kAttr"
              class="ht"
              placeholder="默认key"
            ></ht-input>
          </ht-form-item>
        </el-col>
        <el-col :span="12">
          <ht-form-item label="选项属性名" label-width="140px">
            <ht-input
              v-model="tableList.vAttr"
              class="ht"
              placeholder="默认value"
            ></ht-input>
          </ht-form-item>
        </el-col>
        <el-col :span="12">
          <ht-form-item label="子选项列表属性名" label-width="140px">
            <ht-input
              v-model="tableList.subAttr"
              class="ht"
              placeholder="默认children"
            ></ht-input>
          </ht-form-item>
        </el-col>
      </el-row>
      <div key="custDia" v-if="tableList.dataType == 'SEA'">
        <ht-form-item label="自定义对话框" label-width="140px">
          <!-- 获取单选复选控件动态值选项 @change="setCurrentCustomQuery()"-->
          <ht-load-data
            url="/form/customQuery/v1/list"
            requestMethod="post"
            context="form"
            @after-load-data="afterCustomQueryLoadData"
          ></ht-load-data>
          <ht-select
            class="ht"
            clearable
            filterable
            validate="required"
            @change="setCurrentCustomQuery"
            v-model="tableList.custQuery"
            :options="customQuerys"
            :props="{ key: 'alias', value: 'name' }"
          />
        </ht-form-item>
        <div>
          <ht-form-item label="值属性" label-width="140px">
            <ht-select
              class="ht"
              v-model="tableList.labelBind"
              :options="resultfield"
              :props="{ key: 'comment', value: 'comment' }"
              validate="required"
            />
          </ht-form-item>
          <ht-form-item label="标签属性" label-width="140px">
            <ht-select
              class="ht"
              v-model="tableList.valueBind"
              :options="resultfield"
              :props="{ key: 'comment', value: 'comment' }"
              validate="required"
            />
          </ht-form-item>
        </div>
        <ht-form-item label="绑定请求参数" label-width="140px">
          <el-table
            ref="conditionTable"
            border
            max-height="500px"
            :data="conditionfield"
            tooltip-effect="dark"
            style="width: 790px"
          >
            <el-table-column prop="comment" label="请求参数字段" width="145" />
            <el-table-column prop="bind" label="绑定属性" width="145">
              <template scope="scope">
                <ht-select
                  v-model="scope.row.bind"
                  :options="conditionOptions"
                />
              </template>
            </el-table-column>
            <el-table-column prop="default" label="默认值" width="145">
              <template scope="scope">
                <el-input
                  v-model="scope.row.default"
                  placeholder="请输入默认值"
                ></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="script" label="脚本">
              <template scope="scope">
                <custom-script
                  :ref="'searchPageScript' + scope.$index"
                  v-model="scope.row.script"
                  :id="'search_page_script' + scope.$index"
                />
              </template>
            </el-table-column>
          </el-table>
        </ht-form-item>
      </div>
      <ht-form-item
        key="fixTable"
        label="固定选项"
        label-width="140px"
        v-if="tableList.dataType == 'FIX'"
      >
        <el-button
          icon="el-icon-plus"
          size="small"
          type="primary"
          style="margin-bottom: 10px; margin-right: 10px"
          @click="addDisplayList"
          >添加固定选项</el-button
        >
        <el-button
          style="margin-bottom: 10px; margin-right: 10px"
          @click="setChoScript('fixList')"
          >编辑JSON</el-button
        >
        <el-tooltip
          content="可以通过编辑JSON添加子选项例如{value: '', key: '', children: [{value: '', key: ''}]}"
        >
          <i class="property-tip icon-question" />
        </el-tooltip>
        <el-table
          ref="displayTable"
          border
          :data="tableList.fixList"
          tooltip-effect="dark"
          max-height="500px"
          style="width: 790px"
          default-expand-all
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        >
          <el-table-column prop="key" label="属性值(key)" width="260">
            <template scope="scope">
              <el-input
                v-model="scope.row.key"
                placeholder="请输入属性值"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="value" label="对应名称(value)" width="260">
            <template scope="scope">
              <el-input
                v-model="scope.row.value"
                placeholder="请输入对应名称"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column label="管理">
            <template slot-scope="scope">
              <el-button
                @click="sort(scope.$index, 'down')"
                size="small"
                icon="el-icon-arrow-down"
                plain
              ></el-button>
              <el-button
                @click="sort(scope.$index, 'up')"
                size="small"
                icon="el-icon-arrow-up"
                plain
              ></el-button>
              <el-button
                @click="remove(scope.$index)"
                type="danger"
                size="small"
                icon="el-icon-delete"
                plain
              ></el-button>
            </template>
          </el-table-column>
        </el-table>
      </ht-form-item>
    </el-form>
    <div
      slot="footer"
      class="dialog-footer"
      style="margin-right: 30px; text-align: right"
    >
      <ht-save-button
        scope-name="editSearchSeleList"
        @before-save-data="handleUpdate"
        >保 存</ht-save-button
      >
      <el-button @click="handleClose">取 消</el-button>
    </div>
    <custom-script
      ref="customScript"
      id="scriptSearchSele"
      :updateData="updateDiaData"
      isDialog
    />
  </el-dialog>
</template>
<script>
import utils from "@/utils.js";
const CustomScript = () => import("@/components/common/CustomScript");
export default {
  components: { CustomScript },
  props: {
    updateData: Function
  },
  data() {
    return {
      dialogVisible: false,
      parentOptions: [],
      conditionOptions: [],
      customQuerys: [],
      tableList: {},
      dicKeyOptions: [],
      fieldName: "",
      fieldDesc: "",
      curAttr: "",
      conditionfield: [],
      resultfield: []
    };
  },
  methods: {
    openDialog(data, row) {
      this.fieldName = row.fieldName;
      this.fieldDesc = row.fieldDesc;
      if (row.setting) {
        this.tableList = utils.deepClone(row.setting);
        this.conditionfield = this.tableList.conditionfield || [];
        this.resultfield = this.tableList.resultfield || [];
      } else {
        this.tableList = {
          seleType: 0,
          isCont: 1,
          sym: ",",
          choice: 0,
          clearable: 0,
          choiceSc: "",
          dataType: "FIX",
          dicKey: "",
          parKey: "",
          isUpdate: 0,
          kAttr: "",
          vAttr: "",
          subAttr: "",
          custQuery: "",
          labelBind: "",
          valueBind: "",
          fixList: []
        };
        this.conditionfield = [];
        this.resultfield = [];
      }
      let parentOptions = [],
        conditionOptions = [];
      data.forEach(item => {
        if (item.fieldName && item.fieldName != row.fieldName) {
          let obj = {
            key: item.fieldName,
            value: item.fieldDesc
              ? item.fieldName + "(" + item.fieldDesc + ")"
              : item.fieldName
          };
          if (item.ct == "select") parentOptions.push(obj);
          conditionOptions.push(obj);
        }
      });
      this.parentOptions = parentOptions;
      this.conditionOptions = conditionOptions;
      this.dialogVisible = true;
      if (!this.dicKeyOptions || !this.dicKeyOptions.length) {
        this.loadAllDic();
      }
    },
    loadAllDic() {
      this.$store.dispatch("menu/actionLoadBpmDic").then(res => {
        if (!res || res.length) return;
        for (let key in res) {
          this.dicKeyOptions.push({ key: key, value: key });
        }
      });
    },
    handleUpdate() {
      this.tableList.conditionfield = this.conditionfield;
      this.tableList.resultfield = this.resultfield;
      this.updateData(utils.deepClone(this.tableList));
      this.dialogVisible = false;
    },
    handleClose() {
      this.dialogVisible = false;
    },
    afterCustomQueryLoadData(data) {
      this.customQuerys = data.rows;
    },
    //选择单选或复选的动态选项
    setCurrentCustomQuery(data, selectObj) {
      console.log(data, selectObj);
      let conditionfield = selectObj.conditionfield
        ? JSON.parse(selectObj.conditionfield)
        : [];
      this.resultfield = selectObj.resultfield
        ? JSON.parse(selectObj.resultfield)
        : [];
      //删除掉无效的参数
      var bind = [];
      conditionfield.forEach(item => {
        if (item.defaultType == 1) {
          bind.push(item);
        }
      });
      this.conditionfield = bind;
    },
    setChoScript(attr) {
      this.curAttr = attr;
      let editData =
        attr == "fixList"
          ? JSON.stringify(this.tableList[attr])
          : this.tableList[attr];
      this.$refs.customScript.openDialog(editData);
    },
    addDisplayList() {
      this.tableList.fixList.push({ value: "", key: "" });
    },
    updateDiaData(data) {
      let editData = this.curAttr == "fixList" ? JSON.parse(data) : data;
      this.tableList[this.curAttr] = editData;
    },
    //显示字段排序
    sort(index, type) {
      if ("up" == type) {
        if (index === 0) {
          this.$message({
            message: "已经是列表中第一位",
            type: "warning"
          });
        } else {
          let temp = this.tableList.fixList[index - 1];
          this.$set(
            this.tableList.fixList,
            index - 1,
            this.tableList.fixList[index]
          );
          this.$set(this.tableList.fixList, index, temp);
        }
      } else {
        if (index === this.tableList.fixList.length - 1) {
          this.$message({
            message: "已经是列表中最后一位",
            type: "warning"
          });
        } else {
          let i = this.tableList.fixList[index + 1];
          this.$set(
            this.tableList.fixList,
            index + 1,
            this.tableList.fixList[index]
          );
          this.$set(this.tableList.fixList, index, i);
        }
      }
    },
    //删除显示字段
    remove(index) {
      this.tableList.fixList.splice(index, 1);
    },
    addSub(index) {
      // <el-button @click="addSub(scope.$index)" type="success" size="small" icon="el-icon-plus" plain >子选项</el-button>
      console.log(index);
      if (this.tableList.fixList[index].children) {
        this.tableList.fixList[index].children.push({ value: "", key: "" });
      } else {
        this.tableList.fixList[index].hasChildren = true;
        this.tableList.fixList[index].children = [{ value: "", key: "" }];
      }
      console.log(this.tableList.fixList);
    }
  }
};
</script>

<style lang="scss" scoped>
.ht {
  width: 320px;
}
.shortInput {
  width: 100px;
}
</style>
