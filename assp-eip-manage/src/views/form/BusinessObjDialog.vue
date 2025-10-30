<template>
  <ht-sidebar-dialog
    :visible.sync="dialogVisible"
    :before-close="handleDialogClose"
    :show-close="false"
    width="100%"
    append-to-body
  >
    <template slot="title">
      <div class="flex" style="justify-content: space-between">
        <el-page-header
          @back="handleDialogClose"
          :content="title"
        ></el-page-header>
        <el-button-group>
          <el-button type="primary" @click="validatorForm('save')"
            >保 存</el-button
          >
          <el-button
            v-if="!formData.deployed"
            @click="validatorForm('deployed')"
            >发 布</el-button
          >
          <el-button @click="validatorForm('createTableForm')"
            >创建表单</el-button
          >
          <el-button @click="handleDialogClose">取 消</el-button>
        </el-button-group>
      </div>
    </template>
    <el-form :model="formData" data-vv-scope="form">
      <el-container>
        <el-header height="90px">
          <el-row>
            <div style="height: 38px">
              <div
                style="width: 5px;height: 15px;background-color: #5B9DFF;border-radius: 2px;float: left;margin-top: 2px"
              ></div>
              <div
                style="font-size: 16px;font-weight: bold;float: left;padding-left: 20px;color: rgba(28,28,28,1);font-family:Microsoft YaHei"
              >
                业务对象
              </div>
            </div>
          </el-row>
          <el-row>
            <el-col :span="5">
              <ht-form-item label="描述" label-width="60px">
                <ht-input
                  autocomplete="off"
                  v-model="formData.description"
                  :validate="{ required: true }"
                  :disabled="dataView.type ? true : false"
                ></ht-input>
              </ht-form-item>
            </el-col>
            <el-col :span="5">
              <ht-form-item label="别名" label-width="80px">
                <ht-input
                  v-model="formData.alias"
                  :disabled="dataView.type ? true : false"
                  @change="checkIsChinese()"
                  autocomplete="off"
                  @blur="entBlur"
                  name="alias"
                  v-pinyin="formData.description"
                  :validate="
                    'required: true|regex:^[a-zA-Z][a-zA-Z0-9_]*$,只能输入字母、数字、下划线，且以字母开头'
                  "
                ></ht-input>
              </ht-form-item>
            </el-col>
            <el-col :span="7">
              <ht-form-item label="分类" label-width="80px">
                <eip-sys-type-selector
                  placeholder="请选择分类"
                  :cat-id="'9'"
                  v-model="formData.categoryName"
                  :sys-type-id.sync="formData.categoryId"
                  :validate="{ required: true }"
                />
              </ht-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="支持数据库">
                <el-tooltip
                  class="item"
                  effect="dark"
                  content="勾选后，会在数据库生成对应的库表用于存储业务数据"
                  placement="top-end"
                >
                  <el-switch
                    :disabled="dataView.type ? true : false"
                    v-model="formData.supportDb"
                  ></el-switch>
                </el-tooltip>
              </el-form-item>
            </el-col>
          </el-row>
        </el-header>
        <el-container>
          <el-aside width="320px">
            <div style="height: 41px">
              <el-tooltip
                class="item"
                effect="dark"
                content="一个业务对象有且仅有一个主实体，可以添加任意个子实体"
                placement="right-start"
              >
                <span class="el-icon-question" style="margin-left: 10px"
                  ><strong class="labelTitle" style="margin-left: 1px"
                    >实体列表</strong
                  ></span
                >
              </el-tooltip>
              <el-button
                style="margin-left: 28px"
                @click="addEntRows()"
                type="primary"
                >添加实体</el-button
              >
              <el-button @click="addEntExts()" type="primary"
                >添加外部表</el-button
              >
            </div>
            <el-divider></el-divider>
            <el-scrollbar
              class="scrollbar-fullheight"
              :style="'max-height:' + winHeight + 'px;'"
            >
              <div
                v-for="(item, index) in formData.ents"
                @click="getEntsByIndex(index)"
                :key="index"
                :class="item.isCheck ? 'checkBorder' : 'defaultBorder'"
              >
                <div
                  :class="item.isCheck ? 'checkTitle' : 'defaultTitle'"
                  style="margin-bottom: 10px"
                >
                  <span
                    :class="item.isCheck ? 'labelTitle3' : 'labelTitle2'"
                    style="margin-left: 13px"
                    >{{ item.show }}</span
                  >
                  <span
                    :class="
                      item.isCheck
                        ? 'el-icon-delete-solid2'
                        : 'el-icon-delete-solid'
                    "
                    style="cursor:pointer;margin-left: 70%"
                    v-if="!item.id"
                    @click="deleteEntRows(index)"
                  ></span>
                </div>
                <div style="height: 32px;margin-bottom: 20px">
                  <div
                    style="height: 32px;line-height: 32px;width: 20%;float: left;margin-left: 10px"
                  >
                    实体描述
                  </div>
                  <div style="height: 32px;width: 72%;float: left">
                    <el-form-item>
                      <ht-input
                        :disabled="item.id ? true : false"
                        v-model="item.desc"
                        placeholder="请输入内容"
                        :id="'changeEntsDesc' + index"
                        @blur="
                          entBlur();
                          chineseFormat(
                            'changeEntsDesc' + index,
                            formData.ents,
                            'name',
                            index,
                            item.desc
                          );
                        "
                        :validate="{ required: true }"
                      ></ht-input>
                    </el-form-item>
                  </div>
                </div>
                <div style="height: 42px;margin-bottom: 10px">
                  <div
                    style="height: 32px;line-height: 32px;width: 20%;float: left;;margin-left: 10px"
                  >
                    实体名称
                  </div>
                  <div style="height: 32px;width: 72%;float: left">
                    <el-form-item>
                      <ht-input
                        :disabled="item.id ? true : false"
                        @change="checkIsChinese()"
                        v-model="item.name"
                        placeholder="请输入内容"
                        :id="'entName' + index"
                        :name="'entName' + index"
                        @blur="entBlur"
                        :validate="
                          'required: true|regex:^[a-zA-Z][a-zA-Z0-9_]*$,只能输入字母、数字、下划线，且以字母开头'
                        "
                      ></ht-input>
                    </el-form-item>
                  </div>
                </div>
                <div v-if="item.show != '主实体'" style="height: 32px">
                  <div
                    style="height: 32px;line-height: 32px;width: 20%;float: left;margin-left: 10px"
                  >
                    关系
                  </div>
                  <div style="height: 32px;float: left">
                    <el-form-item>
                      <ht-radio
                        :options="relationData"
                        v-model="item.relation"
                      ></ht-radio>
                    </el-form-item>
                  </div>
                </div>
              </div>
            </el-scrollbar>
          </el-aside>
          <el-main
            style="padding-top: 0px;padding-right: 0px;padding-left: 10px;position: relative"
          >
            <div style="height: 41px;line-height: 41px">
              <el-button
                @click="addAttrRows"
                :disabled="
                  formData.ents[entIndex] &&
                  formData.ents[entIndex].isExternal != '1'
                    ? false
                    : true
                "
                type="primary"
                style="margin-top: 9px;"
              >
                <el-tooltip
                  class="item"
                  effect="dark"
                  content="在实体列表中选中某个实体时，可以查看/编辑该实体下的字段信息"
                  placement="top"
                  ><i class="icon-question" style="margin-right: 8px"
                /></el-tooltip>
                添加字段</el-button
              >
              <el-button
                @click="reloadByEntId(formData.ents[entIndex].id)"
                v-if="
                  formData.ents[entIndex] &&
                  formData.ents[entIndex].isExternal == '1'
                    ? true
                    : false
                "
                type="primary"
                style="margin-top: 9px;"
              >
                刷新元数据</el-button
              >
            </div>
            <el-divider></el-divider>

            <div v-if="formData.ents.length != 0">
              <el-table
                :data="formData.ents[entIndex].attributeList"
                v-if="
                  formData.ents[entIndex].attributeList &&
                    formData.ents[entIndex].attributeList.length > 0
                "
                style="width: 100%"
                :max-height="winHeight"
              >
                <el-table-column label="序号" fixed align="center" width="40">
                  <template slot-scope="scope">
                    <el-form-item>
                      {{ scope.row.index }}
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column
                  fixed
                  prop="date"
                  label="注释"
                  width="120"
                  align="center"
                  ><template slot-scope="scope">
                    <el-form-item>
                      <span
                        v-if="
                          (scope.row.id && formData.deployed) ||
                            scope.row.status == 'hide'
                        "
                        >{{ scope.row.comment }}</span
                      >
                      <ht-input
                        v-else
                        v-model="scope.row.comment"
                        :id="'changeAttrDesc' + scope.$index"
                        :name="'changeAttrDesc' + scope.$index"
                        placeholder="请输入内容"
                        @blur="
                          entBlur();
                          chineseFormat(
                            'attrName' + scope.$index,
                            formData.ents[entIndex].attributeList,
                            'name',
                            scope.$index,
                            scope.row.comment
                          );
                        "
                        :validate="{ required: true }"
                      ></ht-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="名称" width="120" align="center"
                  ><template slot-scope="scope">
                    <el-form-item>
                      <span
                        v-if="
                          (scope.row.id && formData.deployed) ||
                            formData.ents[entIndex].isExternal == '1' ||
                            scope.row.status == 'hide'
                        "
                        >{{ scope.row.name }}</span
                      >
                      <ht-input
                        v-else
                        @change="checkIsChinese()"
                        :id="'attrName' + scope.$index"
                        :name="
                          formData.ents[entIndex].attributeList[scope.$index]
                            .name + scope.$index
                        "
                        v-model="
                          formData.ents[entIndex].attributeList[scope.$index]
                            .name
                        "
                        :validate="
                          'required: true|regex:^[a-zA-Z][a-zA-Z0-9_]*$,名称不规范'
                        "
                        @blur="entBlur"
                        placeholder="请输入内容"
                      ></ht-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="必填" width="70" align="center">
                  <template slot-scope="scope">
                    <el-form-item>
                      <span
                        v-if="
                          (scope.row.id && formData.deployed) ||
                            formData.ents[entIndex].isExternal == '1' ||
                            scope.row.status == 'hide'
                        "
                      >
                        <span v-if="scope.row.isRequired == 1">是</span>
                        <span v-else>否</span>
                      </span>
                      <el-switch
                        v-else
                        v-model="scope.row.isRequired"
                        inactive-value="0"
                        active-value="1"
                      />
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="数据类型" align="center">
                  <el-table-column
                    prop="name"
                    label="类型"
                    width="120"
                    align="center"
                  >
                    <template slot-scope="scope">
                      <el-form-item>
                        <span
                          v-if="
                            (scope.row.id && formData.deployed) ||
                              formData.ents[entIndex].isExternal == '1' ||
                              scope.row.status == 'hide'
                          "
                          >{{ scope.row.dataType }}</span
                        >
                        <ht-select
                          v-else
                          class="m-r"
                          :options="dataType"
                          v-model="scope.row.dataType"
                          @change="defaultDataFormat(scope.row, scope.$index)"
                        />
                      </el-form-item>
                    </template>
                  </el-table-column>
                  <el-table-column align="center" label="格式" width="210">
                    <template slot-scope="scope">
                      <el-form-item>
                        <span
                          v-if="
                            (scope.row.id &&
                              formData.deployed &&
                              scope.row.format != '') ||
                              (scope.row.format != '' &&
                                scope.row.status == 'hide') ||
                              (formData.ents[entIndex].isExternal == '1' &&
                                scope.row.dataType === 'date')
                          "
                          >{{ scope.row.format }}</span
                        >
                        <ht-select
                          v-else-if="scope.row.dataType == 'date'"
                          v-model="scope.row.format"
                          :props="{ key: 'key', value: 'value' }"
                          :options="dateFormat"
                        ></ht-select>
                      </el-form-item>
                    </template>
                  </el-table-column>
                </el-table-column>
                <el-table-column label="属性长度" align="center">
                  <el-table-column
                    prop="name"
                    label="整数长度"
                    width="90"
                    align="center"
                  >
                    <template slot-scope="scope">
                      <el-form-item>
                        <span
                          v-if="
                            (scope.row.attrLength != 0 &&
                              scope.row.id &&
                              formData.deployed) ||
                              formData.ents[entIndex].isExternal == '1' ||
                              (scope.row.status == 'hide' &&
                                scope.row.attrLength != 0)
                          "
                          >{{ scope.row.attrLength }}</span
                        >
                        <el-input
                          v-else-if="
                            scope.row.dataType != 'date' &&
                              scope.row.dataType != 'clob'
                          "
                          @blur="entBlur"
                          :id="'attrLen' + scope.$index"
                          v-model="scope.row.attrLength"
                        ></el-input>
                      </el-form-item>
                    </template>
                  </el-table-column>
                  <el-table-column label="小数长度" width="100" align="center">
                    <template slot-scope="scope">
                      <el-form-item>
                        <span
                          v-if="
                            (scope.row.id &&
                              formData.deployed &&
                              scope.row.dataType == 'number') ||
                              (formData.ents[entIndex].isExternal == '1' &&
                                scope.row.dataType == 'number') ||
                              (scope.row.status == 'hide' &&
                                scope.row.dataType == 'number')
                          "
                          >{{ scope.row.decimalLen }}</span
                        >
                        <el-input
                          v-else-if="scope.row.dataType == 'number'"
                          @blur="entBlur"
                          :id="'decima' + scope.$index"
                          v-model="scope.row.decimalLen"
                        ></el-input>
                      </el-form-item>
                    </template>
                  </el-table-column>
                </el-table-column>
                <el-table-column label="默认值" align="center">
                  <template slot-scope="scope">
                    <el-form-item>
                      <span
                        v-if="
                          (scope.row.defaultValue != '' &&
                            scope.row.dataType != 'date' &&
                            scope.row.id &&
                            formData.deployed) ||
                            scope.row.status == 'hide'
                        "
                        >{{ scope.row.defaultValue }}</span
                      >
                      <ht-input
                        v-else-if="
                          scope.row.dataType != 'clob' &&
                            scope.row.dataType != 'date'
                        "
                        v-model="scope.row.defaultValue"
                        placeholder="请输入内容"
                        :name="'defaultValue' + scope.$index"
                        @blur="entBlur"
                      ></ht-input>
                      <ht-date
                        v-else-if="scope.row.dataType == 'date'"
                        v-model="scope.row.defaultValue"
                        :format="scope.row.format"
                        :value-format="scope.row.format"
                        placeholder="请选择日期"
                      ></ht-date>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column
                  label="操作"
                  fixed="right"
                  align="center"
                  width="100"
                >
                  <template slot-scope="scope">
                    <el-form-item>
                      <span v-if="scope.row.status == 'hide'">已删除</span>
                      <el-dropdown
                        size="mini"
                        split-button
                        v-else-if="
                          formData.ents[entIndex].attributeList.length > 1 &&
                            formData.ents[entIndex].isExternal != '1'
                        "
                        @command="handleCommand"
                        @click="
                          handleCommand({
                            command: 'del',
                            index: scope.$index,
                            row: scope.row
                          })
                        "
                      >
                        <i class="el-icon-delete-solid"></i>
                        <el-dropdown-menu slot="dropdown">
                          <el-dropdown-item
                            :disabled="scope.$index == 0 ? true : false"
                            :command="{
                              command: 'up',
                              row: scope.row,
                              index: scope.$index
                            }"
                            >上升<i class="el-icon-arrow-up"></i
                          ></el-dropdown-item>
                          <el-dropdown-item
                            :disabled="
                              scope.$index ==
                              formData.ents[entIndex].attributeList.length - 1
                                ? true
                                : false
                            "
                            :command="{
                              command: 'down',
                              row: scope.row,
                              index: scope.$index
                            }"
                            >下降<i class="el-icon-arrow-down"></i
                          ></el-dropdown-item>
                        </el-dropdown-menu>
                      </el-dropdown>
                      <el-button
                        size="mini"
                        class="el-icon-delete-solid"
                        plain
                        v-else
                        disabled
                      ></el-button>
                    </el-form-item>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-main>
        </el-container>
      </el-container>
    </el-form>

    <ht-sidebar-dialog
      width="70%"
      title="外部表"
      :visible="dialogVisible2"
      :before-close="handleClose"
      append-to-body
    >
      <el-row>
        <el-col :span="8" style="text-align: right">
          <span>描述：</span
          ><ht-input
            placeholder="请输入描述"
            v-model="entExts.desc"
            @blur="extsBlur"
            name="entExtsDesc"
          />
        </el-col>
        <el-col :span="8" :offset="4">
          <span>名称：</span
          ><ht-input
            placeholder="请输入名称"
            v-pinyin="entExts.desc"
            v-model="entExts.name"
            name="entExtsName"
            @blur="extsBlur"
          />
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="8" style="text-align: right">
          <span>数据源:</span
          ><ht-select
            :options="dataSource"
            :props="{ key: 'alias', value: 'name' }"
            v-model="entExts.dsName"
            name="entExtsDsName"
            @change="
              changeSource();
              extsBlur();
            "
          ></ht-select>
        </el-col>
        <el-col :span="8" :offset="4">
          <span>表名：</span
          ><ht-input v-model="entExts.searchTableName"></ht-input
          ><el-button icon="el-icon-search" @click="getTableList()"></el-button>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="8" style="text-align: right">
          <span>选择外部表:</span
          ><el-select
            @change="
              changeTableName();
              extsBlur();
            "
            v-model="entExts.tableName"
            name="entExtsSelectName"
          >
            <el-option
              v-for="(item, index) in tableList"
              :key="index"
              :label="item.comment"
              :value="item.name"
            >
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="8" :offset="4">
          <span>相关配置：</span><el-tag>主键</el-tag
          ><ht-input disabled placeholder="" v-model="entExts.pk" />
        </el-col>
      </el-row>
      <el-row>
        <el-col :offset="12">
          外键：<ht-select
            name="fkVal"
            @change="extsBlur()"
            :options="entExtsTable"
            v-model="entExts.fk"
            :props="{ key: 'name', value: 'comment' }"
          ></ht-select>
        </el-col>
      </el-row>
      <el-row>
        <el-col :offset="12">
          <el-tag>主键类型</el-tag>
          <ht-radio v-model="entExts.pkType" :options="primaryKeyType" />
        </el-col>
      </el-row>
      <el-scrollbar
        class="scrollbar-fullheight"
        :style="'max-height:' + entExtsTableHeight + 'px;'"
      >
        <el-table :data="entExtsTable" width="100%" border>
          <el-table-column prop="comment" label="注释"></el-table-column>
          <el-table-column prop="name" label="名称"></el-table-column>
          <el-table-column prop="isRequired" label="是否必填">
            <template slot-scope="scope">
              <span disabled v-if="scope.row.isRequired == 0">否</span>
              <span disabled v-else>是</span>
            </template>
          </el-table-column>
          <el-table-column prop="dataType" label="数据类型">
            <template slot-scope="scope">
              <span disabled v-if="scope.row.dataType == 'varchar'"
                >字符串</span
              >
              <span disabled v-if="scope.row.dataType == 'number'">数字</span>
              <span disabled v-if="scope.row.dataType == 'date'">日期</span>
              <span disabled v-if="scope.row.dataType == 'text'">大文本</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="fcolumnType"
            label="属性长度"
          ></el-table-column>
          <el-table-column prop="defaultValue" label="默认值">
            <template slot-scope="scope">
              <ht-date
                v-if="scope.row.dataType == 'date'"
                v-model="scope.row.defaultValue"
                :value-format="scope.row.format"
              ></ht-date>
              <ht-input v-else v-model="scope.row.defaultValue"></ht-input>
            </template>
          </el-table-column>
        </el-table>
      </el-scrollbar>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="validatorEntExts()">确 定</el-button>
        <el-button @click="dialogVisible2 = false">取 消</el-button>
      </span>
    </ht-sidebar-dialog>
  </ht-sidebar-dialog>
</template>

<script>
import form from "@/api/form.js";
import req from "@/request.js";
import utils from "hotent-ui/src/utils";
const eipSysTypeSelector = () =>
  import("@/components/selector/EipSysTypeSelector.vue");
export default {
  components: {
    eipSysTypeSelector
  },
  props: ["dataView", "deployedId", "clickTree"],
  data() {
    return {
      title: "",
      entExtsTableHeight: 0,
      primaryKeyType: [
        { key: "varchar", value: "字符串" },
        { key: "number", value: "数字" }
      ],
      relationData: [
        { key: "onetoone", value: "一对一" },
        { key: "onetomany", value: "一对多" }
      ],
      dataType: [
        { key: "varchar", value: "字符串" },
        { key: "number", value: "数字" },
        { key: "date", value: "日期" },
        { key: "clob", value: "大文本" }
      ],
      dateFormat: [
        { key: "yyyy-MM-dd HH:mm:ss", value: "yyyy-MM-dd HH:mm:ss" },
        { key: "yyyy-MM-dd", value: "yyyy-MM-dd" }
        // { key: "HH:mm:ss", value: "HH:mm:ss" },//现在可以用日期控件和时间控件调整
        // { key: "HH:mm", value: "HH:mm" }
      ],
      typeData: [],
      entIndex: 0, //选中实体下标
      dataSource: [],
      tableList: [], //外部表
      entExtsTable: [], //外部表表格
      isHide: true,
      entExts: {
        comment: "",
        desc: "",
        dsName: "",
        searchTableName: "",
        index: 0,
        isExternal: "1",
        name: "",
        packageId: "",
        pk: "",
        pkType: "",
        relation: "",
        show: "",
        status: "",
        tableName: "",
        attributeList: []
      },
      formData: {
        //表单
        alias: "",
        categoryId: "",
        categoryName: "",
        deployed: 0,
        description: "",
        dsName: "",
        isCreateTable: "",
        isExternal: "",
        status: "normal",
        supportDb: true,
        ents: []
      },
      countAttrLength: 0,
      dialogVisible: false,
      dialogVisible2: false,
      winHeight: 969
    };
  },
  mounted() {
    setInterval(this.maxHeight, 1000);
  },
  methods: {
    maxHeight() {
      let height = this.winHeight - 280;
      if (this.winHeight == height) {
        return;
      }
      if (window.innerHeight) {
        this.winHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.winHeight = document.body.clientHeight;
      }
      this.winHeight = this.winHeight - 280;
    },
    //输入检测
    checkIsChinese(param) {
      var check = new RegExp("[\u4e00-\u9fa5]");
      var pattern = new RegExp(
        "[%--`~!@#$^&*()=|{}':;',\\[\\].<>/?~！@#￥……&*（）——| {}【】‘；：”“'。，、？]"
      );
      if (check.test(param) || pattern.test(param)) {
        this.$message({ message: "请勿输入中文或特殊字符", type: "warning" });
        return true;
      }
    },
    //输入检测
    checkInSpecialCharacters(param) {
      var pattern = new RegExp(
        "[%--`~!@#$^&*()=|{}':;',\\[\\].<>/?~！@#￥……&*（）——| {}【】‘；：”“'。，、？]"
      );
      if (pattern.test(param)) {
        this.$message({ message: "请勿输入特殊字符", type: "warning" });
        return true;
      }
    },
    //数据类型切换设置默认值
    defaultDataFormat(row, index) {
      this.formData.ents[this.entIndex].attributeList[index].attrLength = 0;
      this.formData.ents[this.entIndex].attributeList[index].decimalLen = 0;
      this.formData.ents[this.entIndex].attributeList[index].format = "";
      if (row.dataType == "date") {
        this.formData.ents[this.entIndex].attributeList[index].format =
          "yyyy-MM-dd HH:mm:ss";
      } else if (row.dataType == "varchar") {
        this.formData.ents[this.entIndex].attributeList[index].attrLength = 50;
      } else if (row.dataType == "number") {
        this.formData.ents[this.entIndex].attributeList[index].attrLength = 10;
        this.formData.ents[this.entIndex].attributeList[index].decimalLen = 0;
      }
    },
    //获取选中实体
    getEntsByIndex(index) {
      if (this.formData.ents[index] && !this.formData.ents[index].isCheck) {
        let resultValidate = this.validatorForm();
        if (!(resultValidate == true)) {
          return;
        }
      }
      if (this.formData.ents[index]) {
        this.entIndex = index;
        this.formData.ents.forEach(data => {
          data.isCheck = false;
        });
        this.formData.ents[index].isCheck = true;
      }
    },
    //表单数据加载
    getFormData() {
      form.getEntData(this.dataView.id, resp => {
        resp.data.ents.forEach((entData, index) => {
          if (index === 0) {
            entData.isCheck = true;
          }
          for (let q = 0; q < entData.attributeList.length; q++) {
            if (entData.attributeList[q]) {
              if (entData.attributeList[q].isRequired == 0) {
                entData.attributeList[q].isRequired = "0";
              } else {
                entData.attributeList[q].isRequired = "1";
              }
            }
            for (let i = 0; i < entData.attributeList.length - 1 - q; i++) {
              if (
                entData.attributeList[i].index >
                entData.attributeList[i + 1].index
              ) {
                let temp = entData.attributeList[i];
                entData.attributeList[i] = entData.attributeList[i + 1];
                entData.attributeList[i + 1] = temp;
              }
            }
          }
        });
        this.formData = resp.data;
      });
    },
    //表单对话框
    handleOpen() {
      this.dialogVisible = true;
      this.title = "新建建模";
      this.formData.categoryId = this.clickTree.id;
      this.formData.categoryName = this.clickTree.name;
      if (this.dataView.entIndex != undefined) {
        this.entIndex = this.dataView.entIndex;
      }
      if (this.dataView.id != undefined) {
        this.title = "编辑建模";
        this.getFormData();
      }
    },
    //关闭表单对话框
    handleDialogClose() {
      this.$emit("loadTableData");
      this.dialogVisible = false;
      this.dialogVisible2 = false;
      this.isSave = false;
      this.entIndex = 0;
      this.formData = {
        alias: "",
        categoryId: "",
        categoryName: "",
        deployed: 0,
        description: "",
        dsName: "",
        isCreateTable: "",
        isExternal: "",
        status: "normal",
        supportDb: true,
        ents: []
      };
    },
    //新增实体
    addEntRows() {
      let resultValidate = this.validatorForm();
      if (!(resultValidate == true)) {
        return;
      }
      this.formData.ents.forEach(data => {
        data.isCheck = false;
      });
      this.entIndex = ++this.entIndex;
      let row = {
        desc: "",
        index: this.entIndex,
        name: "",
        packageId: "",
        show: "子实体",
        relation: "onetoone",
        attributeList: [],
        status: "",
        isCheck: true
      };
      if (this.formData.ents.length == 0) {
        this.entIndex = 0;
        row = {
          desc: "",
          index: 0,
          name: "",
          packageId: "",
          show: "主实体",
          relation: "main",
          status: "",
          attributeList: [],
          isCheck: true
        };
      }
      this.formData.ents.push(row);
    },
    //刷新元数据
    reloadByEntId(id) {
      form.reloadByEntId(id).then(resp => {
        if (resp.state) {
          this.$message({ message: resp.message, type: "success" });
          this.getFormData();
        } else {
          this.$message({ message: resp.message, type: "error" });
        }
      });
    },
    //新增字段
    addAttrRows() {
      let row = {
        comment: "",
        name: "",
        isRequired: "0",
        dataType: "varchar",
        format: "",
        intLen: "",
        attrLength: 50,
        decimalLen: 0,
        isNew: true,
        defaultValue: "",
        desc: "",
        index: this.formData.ents[this.entIndex].attributeList.length + 1
      };
      this.formData.ents[this.entIndex].attributeList.push(row);
    },
    //删除实体
    deleteEntRows(index) {
      this.entIndex = index;
      if (!this.formData.ents[this.entIndex].attributeList) {
        this.formData.ents[this.entIndex].attributeList = [];
      }
      this.formData.ents.splice(index, 1);
      if (this.entIndex >= this.formData.ents.length) {
        this.entIndex = this.formData.ents.length - 1;
        this.getEntsByIndex(this.entIndex);
      }
      if (this.formData.ents.length > 0) {
        if (index == 0) {
          this.formData.ents[0].show = "主实体";
          this.formData.ents[0].relation = "main";
        }
      }
    },
    //删除字段
    deleteAttrRows(row, index) {
      if (row.id == undefined) {
        this.formData.ents[this.entIndex].attributeList.splice(index, 1);
        this.formData.ents[this.entIndex].attributeList.forEach(
          (item, attrIndex) => {
            if (attrIndex == index) {
              item.index = item.index - 1;
              ++index;
            }
          }
        );
        return;
      }
      if (!this.formData.deployed) {
        form.deleteAttr(row.id).then(resp => {
          if (resp.data.state) {
            this.$message({ message: resp.data.message, type: "success" });
            this.getFormData();
          } else {
            this.$message({ message: resp.data.message, type: "error" });
          }
        });
      } else {
        form.removeAttr(row).then(resp => {
          if (resp.data.state) {
            this.$message({ message: resp.data.message, type: "success" });
            this.getFormData();
          } else {
            this.$message({ message: resp.data.message, type: "error" });
          }
        });
      }
    },
    //数据源
    addEntExts(cb) {
      this.dialogVisible2 = true;
      form
        .getDataSource()
        .then(resp => {
          this.dataSource = resp.data;
        })
        .finally(() => cb && cb());
    },
    changeSource() {
      this.entExts.tableName = "";
      this.entExts.searchTableName = "";
      this.entExtsTable = [];
      this.getTableList();
    },
    //外部表数据
    getTableList(cb) {
      if (!this.entExts.dsName) {
        document.getElementsByName("entExtsDsName")[0].focus();
        document.getElementsByName("entExtsDsName")[0].style.border =
          "1px solid red";
        this.$message({ message: "请选择数据源", type: "warning" });
        return;
      }
      var param = {
        dsalias: this.entExts.dsName,
        isTable: "1",
        objName: this.entExts.searchTableName
      };
      form
        .getTableList(param)
        .then(resp => {
          resp.data.forEach(v => {
            v.comment = v.name + "(" + v.comment + ")";
          });
          this.tableList = resp.data;
          this.$message({ message: "获取列表成功", type: "success" });
        })
        .catch(() => {
          this.$message({ message: "获取列表失败", type: "error" });
        })
        .finally(() => cb && cb());
    },
    //外部表选择
    changeTableName(data) {
      let winHeight = 969;
      if (window.innerHeight) {
        winHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        winHeight = document.body.clientHeight;
      }
      this.entExtsTableHeight = winHeight - 280;

      var param = {
        dsalias: this.entExts.dsName,
        isTable: "1",
        objName: this.entExts.tableName
      };
      form.changeTableName(param).then(resp => {
        this.entExtsTable = JSON.parse(
          JSON.stringify(resp.data.table.columnList)
            .replace(/charLen/g, "attrLength")
            .replace(/fieldName/g, "name")
            .replace(/columnType/g, "dataType")
            .replace(/fdataType/g, "fcolumnType")
        );
        this.entExtsTable.forEach(item => {
          item.fieldName = item.name;
        });
        resp.data.table.primayKey.forEach(data => {
          this.entExts.pk = data.fieldName;
          this.entExts.pkType = data.columnType;
        });
      });
    },
    validatorForm(param) {
      this.countAttrLength = 0;
      this.checkEnt = true;
      this.checkAttr = true;
      this.checkDefaultValue = true;
      var regPos = new RegExp("^[0-9]+[0-9]*]*$");
      if (
        this.checkIsChinese(this.formData.alias) ||
        this.checkInSpecialCharacters(this.formData.description)
      ) {
        return;
      }
      if (this.formData.description == "") {
        this.$message({ message: "请输入描述", type: "warning" });
        return false;
      } else if (this.formData.alias == "") {
        this.$message({ message: "请输入别名", type: "warning" });
        return false;
      } else if (this.formData.categoryId == "") {
        this.$message({ message: "请选择分类", type: "warning" });
        return false;
      }
      let entVal = {};
      for (let i = 0; i < this.formData.ents.length; i++) {
        if (!entVal["desc" + this.formData.ents[i].desc]) {
          entVal["desc" + this.formData.ents[i].desc] = this.formData.ents[
            i
          ].desc;
        } else {
          this.$message({ message: "实体描述重复", type: "warning" });
          this.entBlurDescRepeatIndex = i;
          document
            .getElementById("changeEntsDesc" + i)
            .getElementsByTagName("div")[0]
            .lastElementChild.focus();
          document
            .getElementById("changeEntsDesc" + i)
            .getElementsByTagName("div")[0].lastElementChild.style.border =
            "1px solid red";
          return false;
        }
        if (!entVal["name" + this.formData.ents[i].name]) {
          entVal["name" + this.formData.ents[i].name] = this.formData.ents[
            i
          ].name;
        } else {
          this.entBlurNameRepeatIndex = i;
          this.$message({ message: "实体名称重复", type: "warning" });
          document
            .getElementById("entName" + i)
            .getElementsByTagName("div")[0]
            .lastElementChild.focus();
          document
            .getElementById("entName" + i)
            .getElementsByTagName("div")[0].lastElementChild.style.border =
            "1px solid red";
          return false;
        }
        if (this.checkIsChinese(this.formData.ents[i].name)) {
          this.checkEnt = false;
          this.checkEntIndex = i;
          document
            .getElementById("entName" + i)
            .getElementsByTagName("div")[0]
            .firstElementChild.focus();
          document
            .getElementById("entName" + i)
            .getElementsByTagName("div")[0].firstElementChild.style.border =
            "1px solid red";
          return;
        }
        if (this.formData.ents[i].desc == "") {
          this.$message({ message: "请输入描述", type: "warning" });
          return false;
        } else if (this.formData.ents[i].name == "") {
          this.$message({ message: "请输入实体名", type: "warning" });
          return false;
        } else if (this.formData.ents[i].attributeList.length > 0) {
          let attrVal = {};
          for (let j = 0; j < this.formData.ents[i].attributeList.length; j++) {
            this.formData.ents[i].attributeList[j].desc = this.formData.ents[
              i
            ].attributeList[j].comment;
            if (
              !attrVal["name" + this.formData.ents[i].attributeList[j].name]
            ) {
              attrVal[
                "name" + this.formData.ents[i].attributeList[j].name
              ] = this.formData.ents[i].attributeList[j].name;
            } else {
              this.entAttrIndex = i;
              this.attrNameIndex = j;
              this.attrNameRepeatIndex = j;
              document.getElementById("attrName" + j).focus();
              document
                .getElementById("attrName" + j)
                .getElementsByTagName("div")[0].firstElementChild.style.border =
                "1px solid red";
              this.$message({ message: "字段名重复", type: "warning" });
              return false;
            }
            if (
              this.checkIsChinese(this.formData.ents[i].attributeList[j].name)
            ) {
              this.entAttrIndex = i;
              this.checkAttr = false;
              this.checkAttrNameIndex = j;
              document
                .getElementById(this.formData.ents[i].attributeList[j].name + j)
                .getElementsByTagName("div")[0]
                .firstElementChild.focus();
              document
                .getElementById(this.formData.ents[i].attributeList[j].name + j)
                .getElementsByTagName("div")[0].firstElementChild.style.border =
                "1px solid red";
              return false;
            }
            if (
              this.formData.ents[i].attributeList[j].attrLength === "" &&
              this.formData.ents[i].attributeList[j].attrLength !== 0
            ) {
              if (
                !regPos.test(this.formData.ents[i].attributeList[j].attrLength)
              ) {
                this.entAttrIndex = i;
                this.attrLenIndex = j;
                document.getElementById("attrLen" + j).focus();
                document.getElementById("attrLen" + j).style.border =
                  "1px solid red";
                this.$message({ message: "请输入正确数字", type: "warning" });
                return false;
              }
            }
            if (
              this.formData.ents[i].attributeList[j].decimalLen === "" &&
              this.formData.ents[i].attributeList[j].decimalLen !== 0
            ) {
              if (
                !regPos.test(this.formData.ents[i].attributeList[j].decimalLen)
              ) {
                this.entAttrIndex = i;
                this.attrDecimaIndex = j;
                document.getElementById("decima" + j).focus();
                document.getElementById("decima" + j).style.border =
                  "1px solid red";
                this.$message({ message: "请输入正确数字", type: "warning" });
                return false;
              }
            }
            if (this.formData.ents[i].attributeList[j].decimalLen) {
              if (
                this.formData.ents[i].attributeList[j].decimalLen.length > 1
              ) {
                let decimalLen = this.formData.ents[i].attributeList[
                  j
                ].decimalLen.substr(0, 1);
                if (decimalLen == "0") {
                  this.formData.ents[i].attributeList[
                    j
                  ].decimalLen = this.formData.ents[i].attributeList[
                    j
                  ].decimalLen.substr(
                    1,
                    this.formData.ents[i].attributeList[j].decimalLen.length
                  );
                }
              }
              if (
                this.formData.ents[i].attributeList[j].decimalLen < 0 ||
                this.formData.ents[i].attributeList[j].decimalLen > 30
              ) {
                this.entAttrIndex = i;
                this.attrDecimaIndex = j;
                document.getElementById("decima" + j).focus();
                document.getElementById("decima" + j).style.border =
                  "1px solid red";
                this.$message({
                  message: "小数长度不能小于0或者大于30",
                  type: "warning"
                });
                return false;
              }
            }
            if (this.formData.ents[i].attributeList[j].dataType === "varchar") {
              this.countAttrLength += parseInt(
                this.formData.ents[i].attributeList[j].attrLength
              );
            }
            if (this.formData.ents[i].attributeList[j].attrLength) {
              if (
                this.formData.ents[i].attributeList[j].attrLength.length > 1
              ) {
                let attrLength = this.formData.ents[i].attributeList[
                  j
                ].attrLength.substr(0, 1);
                if (attrLength == "0") {
                  this.formData.ents[i].attributeList[
                    j
                  ].attrLength = this.formData.ents[i].attributeList[
                    j
                  ].attrLength.substr(
                    1,
                    this.formData.ents[i].attributeList[j].attrLength.length
                  );
                }
              }
              if (
                this.formData.ents[i].attributeList[j].dataType === "varchar"
              ) {
                if (
                  this.formData.ents[i].attributeList[j].attrLength < 0 ||
                  this.countAttrLength > 21500
                ) {
                  this.entAttrIndex = i;
                  this.attrLenIndex = j;
                  document.getElementById("attrLen" + j).focus();
                  document.getElementById("attrLen" + j).style.border =
                    "1px solid red";
                  this.$message({
                    message: "整数长度不能小于0或者长度总和超出21500",
                    type: "warning"
                  });
                  return false;
                }
              }
              if (
                this.formData.ents[i].attributeList[j].dataType === "number"
              ) {
                let defaultVal = this.formData.ents[i].attributeList[
                  j
                ].defaultValue.split(".");
                if (
                  Number(this.formData.ents[i].attributeList[j].attrLength) > 65
                ) {
                  this.entAttrIndex = i;
                  this.attrLenIndex = j;
                  document.getElementById("attrLen" + j).focus();
                  document.getElementById("attrLen" + j).style.border =
                    "1px solid red";
                  this.$message({
                    message: "整数长度最大值为65",
                    type: "warning"
                  });
                  return false;
                }
                if (
                  defaultVal[1] &&
                  Number(defaultVal[1].length) >
                    Number(this.formData.ents[i].attributeList[j].decimalLen)
                ) {
                  this.defaultValueIndex = j;
                  this.defaultValueType = "number";
                  this.checkDefaultValue = false;
                  document.getElementsByName("defaultValue" + j)[0].focus();
                  document.getElementsByName(
                    "defaultValue" + j
                  )[0].style.border = "1px solid red";
                  this.$message({
                    message: "默认值中小数长度超出设置值",
                    type: "warning"
                  });
                  return false;
                }
                if (
                  !regPos.test(
                    Number(this.formData.ents[i].attributeList[j].defaultValue)
                  ) &&
                  Number(this.formData.ents[i].attributeList[j].decimalLen) == 0
                ) {
                  this.defaultValueIndex = j;
                  this.defaultValueType = "number";
                  this.checkDefaultValue = false;
                  document.getElementsByName("defaultValue" + j)[0].focus();
                  document.getElementsByName(
                    "defaultValue" + j
                  )[0].style.border = "1px solid red";
                  this.$message({ message: "默认值应为数字", type: "warning" });
                  return false;
                }
              }
              if (
                this.formData.ents[i].attributeList[j].defaultValue.length >
                this.formData.ents[i].attributeList[j].attrLength
              ) {
                this.defaultValueIndex = j;
                this.defaultValueType = "varchar";
                this.checkDefaultValue = false;
                document.getElementsByName("defaultValue" + j)[0].focus();
                document.getElementsByName("defaultValue" + j)[0].style.border =
                  "1px solid red";
                this.$message({
                  message: "默认值长度需小于整数长度",
                  type: "warning"
                });
                return false;
              }
            }
            if (this.formData.ents[i].attributeList[j].name == "") {
              this.$message({ message: "请输入字段名", type: "warning" });
              return false;
            } else if (this.formData.ents[i].attributeList[j].comment == "") {
              this.$message({ message: "请输入描述", type: "warning" });
              return false;
            }
          }
        } else {
          this.$message({ message: "请添加字段", type: "warning" });
          return false;
        }
      }
      if (param == "deployed") {
        this.deployedEntData();
        return true;
      } else if (param == "save") {
        this.saveEntData();
        return true;
      } else if (param == "createTableForm") {
        this.createTableForm();
        return true;
      }
      return true;
    },
    entBlur() {
      if (typeof this.entBlurDescRepeatIndex == "number") {
        document
          .getElementById("changeEntsDesc" + this.entBlurDescRepeatIndex)
          .getElementsByTagName("div")[0].firstElementChild.style.border = "";
      }
      if (typeof this.entBlurNameRepeatIndex == "number") {
        document
          .getElementById("entName" + this.entBlurNameRepeatIndex)
          .getElementsByTagName("div")[0].firstElementChild.style.border = "";
      }
      if (this.checkEnt && typeof this.checkEntIndex == "number") {
        document
          .getElementById("entName" + this.checkEntIndex)
          .getElementsByTagName("div")[0].firstElementChild.style.border = "";
        this.checkEnt = true;
      }
      if (typeof this.attrNameIndex == "number") {
        document
          .getElementById("attrName" + this.attrNameRepeatIndex)
          .getElementsByTagName("div")[0].firstElementChild.style.border = "";
      }
      if (this.checkAttr && typeof this.checkAttrNameIndex == "number") {
        document
          .getElementById(
            this.formData.ents[this.entAttrIndex].attributeList[
              this.checkAttrNameIndex
            ].name + this.checkAttrNameIndex
          )
          .getElementsByTagName("div")[0].firstElementChild.style.border = "";
        this.checkAttr = true;
      }
      if (this.checkDefaultValue && this.defaultValueType) {
        document.getElementsByName(
          "defaultValue" + this.defaultValueIndex
        )[0].style.border = "";
        this.checkAttr = true;
      }
      if (typeof this.attrLenIndex == "number") {
        document.getElementById("attrLen" + this.entAttrIndex).style.border =
          "";
      }
      if (typeof this.attrDecimaIndex == "number") {
        document.getElementById("decima" + this.entAttrIndex).style.border = "";
      }
    },
    //发布并保存实体
    deployedEntData() {
      this.formData.deployed = true;
      form
        .saveEntData(this.formData)
        .then(resp => {
          if (resp.data.state) {
            this.$confirm("发布成功，是否跳转到业务表单页面？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            })
              .then(() => {
                this.handleDialogClose();
                this.$router.push("/form");
              })
              .catch(() => {
                this.handleDialogClose();
                this.dataView.id = "";
              });
          }
        })
        .catch(() => {
          this.formData.deployed = false;
        });
    },
    //保存实体
    saveEntData() {
      form.saveEntData(this.formData).then(resp => {
        if (resp.data.state) {
          let message = "是否继续操作？";
          if (this.isSave) {
            message = "是否跳转到业务表单页面";
          }
          this.$confirm("保存成功，" + message, "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              if (this.isSave) {
                this.$router.push("/form");
              }
              if (resp.data.message != null) {
                this.dataView.id = resp.data.message;
              }
              this.handleDialogClose();
              this.$emit("opreta", "edit");
              this.$emit("opretaId", this.dataView.id);
            })
            .catch(() => {
              this.$emit("loadTableData");
              this.handleDialogClose();
              this.dataView.id = "";
            });
        }
      });
    },
    handleClose() {
      this.dialogVisible2 = false;
    },
    validatorEntExts() {
      if (!this.entExts.desc) {
        this.$message({ message: "请输入描述", type: "warning" });
        document.getElementsByName("entExtsDesc")[0].focus();
        document.getElementsByName("entExtsDesc")[0].style.border =
          "1px solid red";
        return;
      } else if (!this.entExts.name) {
        document.getElementsByName("entExtsName")[0].focus();
        document.getElementsByName("entExtsName")[0].style.border =
          "1px solid red";
        this.$message({ message: "请输入名称", type: "warning" });
        return;
      } else if (!this.entExts.dsName) {
        document.getElementsByName("entExtsDsName")[0].focus();
        document.getElementsByName("entExtsDsName")[0].style.border =
          "1px solid red";
        this.$message({ message: "请选择数据源", type: "warning" });
        return;
      } else if (!this.entExts.tableName) {
        document.getElementsByName("entExtsSelectName")[0].focus();
        document.getElementsByName("entExtsSelectName")[0].style.border =
          "1px solid red";
        this.$message({ message: "请输入外部表名称", type: "warning" });
        return;
      }
      this.inserToFormData();
    },
    extsBlur() {
      if (this.entExts.desc) {
        document.getElementsByName("entExtsDesc")[0].style.border = "";
      } else if (this.entExts.name) {
        document.getElementsByName("entExtsName")[0].style.border = "";
      } else if (this.entExts.dsName) {
        document.getElementsByName("entExtsDsName")[0].style.border = "";
      } else if (this.entExts.tableName) {
        document.getElementsByName("entExtsSelectName")[0].style.border = "";
      }
    },
    //外部表数据加入表单
    inserToFormData() {
      this.entExts.index = this.formData.ents.length;
      this.entIndex = this.entExts.index;
      this.entExts.relation = "onetoone";
      this.entExts.show = "子实体";
      if (this.formData.ents.length == 0) {
        this.entExts.show = "主实体";
        this.entExts.relation = "main";
        this.formData.ents.splice(this.entIndex, 1, this.entExts);
        this.formData.ents[this.entIndex].attributeList = this.entExtsTable;
      } else {
        this.formData.ents.push(this.entExts);
        this.formData.ents[this.entIndex].attributeList = this.entExtsTable;
      }
      let _this = this;
      this.formData.ents[this.entIndex].attributeList = this.formData.ents[
        this.entIndex
      ].attributeList.filter(item => {
        let val = item.name.toUpperCase();
        return (
          val != _this.entExts.pk.toUpperCase() &&
          val != "F_FORM_DATA_REV_" &&
          val != "REF_ID_" &&
          (!_this.entExts.fk || val != _this.entExts.fk.toUpperCase())
        );
      });
      this.formData.ents[this.entIndex].attributeList.forEach((item, index) => {
        item.index = index + 1;
      });
      this.dialogVisible2 = false;
      this.entExtsTable = [];
      this.getEntsByIndex(this.entIndex);
      this.tableList = [];
      this.entExts = {
        desc: "",
        dsName: "",
        index: 0,
        isExternal: "1",
        name: "",
        packageId: "",
        pk: "",
        pkType: "",
        relation: "",
        show: "",
        status: "",
        tableName: "",
        attributeList: []
      };
    },
    //创建表单
    createTableForm() {
      if (this.dataView.id == undefined) {
        this.deployedEntData();
      } else {
        this.isSave = true;
        this.saveEntData();
      }
    },
    chineseFormat(id, list, param, index, v) {
      let _this = this;
      let d = document.getElementById(id);
      // disabled 或者 readonly 时 不需要请求
      let timer = null;
      if (d === null || d.__vue__.disabled || d.__vue__.readonly) return;
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(function() {
        req
          .request({
            url: `${window.context.portal}/base/tools/v1/getPinyin`,
            method: "GET",
            params: { chinese: v, type: 0 }
          })
          .then(res => {
            if (res.data.state) {
              list[index][param] = res.data.value;
              _this.checkIsChinese(res.data.value);
            }
          });
      }, 500);
    },
    handleCommand(param) {
      switch (param.command) {
        case "del":
          this.deleteAttrRows(param.row, param.index);
          break;
        case "up":
          this.attrUp(param.row, param.index);
          break;
        case "down":
          this.attrDown(param.row, param.index);
          break;
        default:
          break;
      }
    },
    attrUp(row, index) {
      this.formData.ents[this.entIndex].attributeList[index].index =
        this.formData.ents[this.entIndex].attributeList[index].index - 1;
      this.formData.ents[this.entIndex].attributeList[index - 1].index =
        this.formData.ents[this.entIndex].attributeList[index - 1].index + 1;
      this.formData.ents[this.entIndex].attributeList = utils.arrayMove(
        this.formData.ents[this.entIndex].attributeList,
        row,
        "up"
      );
    },
    attrDown(row, index) {
      this.formData.ents[this.entIndex].attributeList[index].index =
        this.formData.ents[this.entIndex].attributeList[index].index + 1;
      this.formData.ents[this.entIndex].attributeList[index + 1].index =
        this.formData.ents[this.entIndex].attributeList[index + 1].index - 1;
      this.formData.ents[this.entIndex].attributeList = utils.arrayMove(
        this.formData.ents[this.entIndex].attributeList,
        row,
        "down"
      );
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-aside {
  overflow: hidden;
}
.labelTitle {
  width: 56px;
  height: 15px;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  color: rgba(28, 28, 28, 1);
  line-height: 48px;
}
.labelTitle2 {
  width: 43px;
  height: 15px;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  color: rgba(145, 145, 145, 1);
  line-height: 30px;
}
.labelTitle3 {
  width: 43px;
  height: 15px;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  color: rgba(255, 255, 255, 1);
  line-height: 24px;
}
.checkTitle {
  width: 280px;
  height: 30px;
  background: rgba(91, 157, 255, 1);
  border: 1px solid rgba(91, 157, 255, 1);
}
.defaultTitle {
  width: 280px;
  height: 30px;
  background: rgba(244, 244, 245, 1);
  border: 1px solid rgba(236, 237, 241, 1);
}
.el-icon-delete-solid2 {
  color: white;
  width: 12px;
  height: 12px;
}
.el-icon-delete-solid2:before {
  content: "\E7C9";
}
.checkBorder {
  width: 281px;
  background: rgba(255, 255, 255, 1);
  border: 1px solid rgba(91, 157, 255, 1);
  margin-bottom: 10px;
  margin-left: 10px;
}
.defaultBorder {
  width: 281px;
  background: rgba(255, 255, 255, 1);
  border: 1px solid rgba(236, 237, 241, 1);
  margin-bottom: 10px;
  margin-left: 10px;
}
.el-scrollbar__wrap {
  overflow-x: hidden;
}
.el-divider--horizontal {
  margin-bottom: 15px;
  margin-top: 10px;
}
::v-deep td .el-form-item__error {
  top: 100%;
}
::v-deep .el-dialog__body {
  overflow-y: hidden;
}
</style>
