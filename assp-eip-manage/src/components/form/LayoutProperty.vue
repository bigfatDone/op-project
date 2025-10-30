<template>
  <div style="margin: 15px">
    <template v-if="data && data.ctrlType == 'grid'">
      <ht-form-item label="栅格间隔" label-width="65px">
        <ht-input
          type="number"
          v-model="data.options.gutter"
          size="mini"
          width="156px"
        >
          <template slot="append">
            <span>px</span>
          </template>
        </ht-input>
      </ht-form-item>
      <ht-form-item label-width="65px">
        <template slot="label">
          <el-tooltip
            content="一行被切分为24分栏，通过列配置可以将一行划分为多列，每一列指定包含几个分栏。"
          >
            <i class="property-tip icon-question" />
          </el-tooltip>
          <span>列配置</span>
        </template>
        <draggable
          tag="ul"
          class="column-ul"
          :list="data.columns"
          v-bind="{
            group: { name: 'options' },
            ghostClass: 'ghost',
            handle: '.drag-item'
          }"
          handle=".drag-item"
        >
          <li v-for="(item, index) in data.columns" :key="index">
            <i class="drag-item icon-draggable"></i>
            <ht-input
              size="mini"
              width="130px"
              :min="0"
              :max="24"
              type="number"
              v-model.number="item.span"
            />
            &nbsp;&nbsp;<el-button
              type="text"
              @click="handleGridColumnStyle(index)"
              >样式</el-button
            >
            <el-button
              @click="handleGridColumnRemove(index)"
              circle
              plain
              class="grid-remove-button"
              type="danger"
              size="mini"
              icon="el-icon-minus"
            ></el-button>
          </li>
        </draggable>
        <div style="margin-left: 22px;">
          <el-button type="text" @click="handleGridColumnAdd"
            >添加一列</el-button
          >
        </div>
      </ht-form-item>
      <ht-form-item label="横向排列" label-width="65px">
        <ht-select
          v-model="data.options.justify"
          :options="[
            { key: 'start', value: '左对齐' },
            { key: 'end', value: '右对齐' },
            { key: 'center', value: '居中' },
            { key: 'space-around', value: '两侧间隔相等' },
            { key: 'space-between', value: '两端对齐' }
          ]"
        />
      </ht-form-item>
      <ht-form-item label="纵向排列" label-width="65px">
        <ht-select
          v-model="data.options.align"
          :options="[
            { key: 'top', value: '顶部对齐' },
            { key: 'middle', value: '居中' },
            { key: 'bottom', value: '底部对齐' }
          ]"
        />
      </ht-form-item>
    </template>

    <!--table选项卡配置-->
    <template v-else-if="data && data.ctrlType == 'tab'">
      <ht-form-item label-width label="风格类型">
        <el-radio-group v-model="data.options.type">
          <el-radio-button label>默认</el-radio-button>
          <el-radio-button label="card">选项卡</el-radio-button>
          <el-radio-button label="border-card">卡片化</el-radio-button>
        </el-radio-group>
      </ht-form-item>
      <ht-form-item label-width label="选项卡位置">
        <el-radio-group v-model="data.options.align">
          <el-radio-button label="top">顶部</el-radio-button>
          <el-radio-button label="left">左侧</el-radio-button>
          <el-radio-button label="right">右侧</el-radio-button>
          <el-radio-button label="bottom">底部</el-radio-button>
        </el-radio-group>
      </ht-form-item>
      <ht-form-item label-width>
        <ht-checkbox
          v-model="data.options.nextCheck"
          :options="[{ key: 'true', value: '页签、切换前是否校验当前页' }]"
        />
      </ht-form-item>
      <ht-form-item label-width label="标签配置项">
        <draggable
          tag="ul"
          class="column-ul"
          :list="data.columns"
          v-bind="{
            group: { name: 'options' },
            ghostClass: 'ghost',
            handle: '.drag-item'
          }"
          handle=".drag-item"
        >
          <li v-for="(item, index) in data.columns" :key="index">
            <i class="drag-item icon-draggable"></i>
            <ht-input size="mini" width="130px" v-model="item.span" />
            <el-button
              @click="handleGridColumnRemove(index)"
              circle
              plain
              class="grid-remove-button"
              type="danger"
              size="mini"
              icon="el-icon-minus"
            ></el-button>
          </li>
        </draggable>
        <div style="margin-left: 22px;">
          <el-button type="text" @click="handleGridColumnAdd('tab')"
            >添加标签</el-button
          >
        </div>
      </ht-form-item>
    </template>

    <!--分页配置-->

    <template v-else-if="data && data.ctrlType == 'page'">
      <h3>无内容</h3>
    </template>
    <!--分页步骤条-->
    <template v-else-if="data && data.ctrlType == 'pageSteps'">
      <ht-form-item label-width label="是否显示分页步骤条">
        <el-switch
          v-model="data.isShow"
          active-color="#13ce66"
          inactive-color="#ff4949"
        ></el-switch>
      </ht-form-item>
      <ht-form-item label-width label="分页步骤名配置">
        <li v-for="(item, index) in data.pageStepsArr" :key="index">
          <i class="drag-item icon-draggable"></i>
          <ht-input size="mini" width="130px" v-model="item.name" />
        </li>
      </ht-form-item>
    </template>

    <!--分页按钮配置-->
    <template v-else-if="data && data.ctrlType == 'pageButton'">
      <h1>分页按钮配置:</h1>
      <h3>下一步按钮配置:</h3>
      <ht-form-item label-width label="按钮名">
        <ht-input v-model="data.nextButton.name" />
      </ht-form-item>

      <ht-form-item label-width label="按钮图标">
        <div
          style="float: right;
  margin-right: 15px;"
        >
          <IconDialog @selected="pegeNextIcon" />
        </div>
      </ht-form-item>
      <ht-form-item label-width label="按钮颜色">
        <div style="height: 0px;margin-top:10px;margin-bottom:20px;">
          <el-color-picker
            v-model="data.nextButton.color"
            size="mini"
          ></el-color-picker>
        </div>
      </ht-form-item>
      <!-- <ht-form-item label-width label="按钮前置脚本">
        <ht-input v-model="data.nextButton.preScript" />
        <el-button class="btn-padding" icon="el-icon-plus" @click="autoRunJSScript(1,true)">设置自定义脚本</el-button>
      </ht-form-item>
      <ht-form-item label-width label="按钮后置脚本">
        <ht-input v-model="data.nextButton.rearScript" />
      </ht-form-item>-->
      <h3>上一步按钮配置:</h3>
      <ht-form-item label-width label="按钮名">
        <ht-input v-model="data.backButton.name" />
      </ht-form-item>

      <ht-form-item label-width label="按钮图标">
        <div
          style="float: right;
  margin-right: 15px;"
        >
          <IconDialog @selected="pegeBackIcon" />
        </div>
      </ht-form-item>
      <ht-form-item label-width label="按钮颜色">
        <div style="height: 0px;margin-top:10px;margin-bottom:20px;">
          <el-color-picker
            v-model="data.backButton.color"
            size="mini"
          ></el-color-picker>
        </div>
      </ht-form-item>
      <el-dialog
        title="按钮脚本"
        :visible.sync="pageBtnScriptDialog"
        append-to-body
        class="urgent-text"
        :before-close="pageBtnScriptDialogOk"
        :close-on-click-modal="false"
        width="600px"
      >
        <el-row style="height:100%">
          <textarea
            v-model="pageBtnScriptBase"
            type="textarea"
            rows="30"
            autocomplete="off"
            ref="scriptText"
            style="width: 99%;height:100%;"
          ></textarea>
        </el-row>
        <div slot="footer" class="dialog-footer">
          <el-button @click="pageBtnScriptDialogClose">取 消</el-button>
          <el-button type="primary" @click="pageBtnScriptDialogOk"
            >确 定</el-button
          >
        </div>
      </el-dialog>
    </template>

    <!--折叠面板配置-->
    <template v-else-if="data && data.ctrlType == 'accordion'">
      <ht-form-item label-width label="折叠面板配置">
        <!--<ht-checkbox v-model="data.options.accordion" :options="[{key: 'true', value: '是否手风琴模式'}]" />-->
        <!-- <ht-checkbox
          v-model="data.options.nextCheck"
          :options="[{ key: 'true', value: '面板、折叠前是否校验当前面板' }]"
        /> -->
        <el-input
          v-model="data.options.diyJs"
          size="mini"
          placeholder="自定义js"
        ></el-input>
      </ht-form-item>

      <ht-form-item label-width label="面板配置">
        <draggable
          tag="ul"
          class="column-ul"
          :list="data.columns"
          v-bind="{
            group: { name: 'options' },
            ghostClass: 'ghost',
            handle: '.drag-item'
          }"
          handle=".drag-item"
        >
          <li v-for="(item, index) in data.columns" :key="index">
            <i class="drag-item icon-draggable"></i>
            <ht-input size="mini" width="130px" v-model="item.span" />

            <el-input
              v-model="item.showflag"
              style="width:130px;"
              size="mini"
              placeholder="输入隐藏逻辑"
            ></el-input>
            <el-switch
              v-model="item.isOpen"
              @change="switchChange(item)"
              active-text="是否展开"
              inactive-value="false"
              active-value="true"
              style="margin-left: 10px"
            ></el-switch>
            <el-input
              v-model="item.idKey"
              style="width:130px;"
              size="mini"
              placeholder="输入折叠面板标识"
            ></el-input>
            <el-button
              @click="handleGridColumnRemove(index)"
              style="margin-left: 10px"
              circle
              plain
              class="grid-remove-button"
              type="danger"
              size="mini"
              icon="el-icon-minus"
            ></el-button>
          </li>
        </draggable>
        <div style="margin-left: 22px;">
          <el-button type="text" @click="handleGridColumnAdd('collapse')"
            >添加面板</el-button
          >
        </div>
      </ht-form-item>
    </template>

    <template v-else-if="data && data.ctrlType == 'subtable'">
      <ht-form-item label-width label="绑定子表">
        <ht-select
          v-model="data.options.boSubEntity"
          :options="subTables"
          :props="{ key: 'name', value: 'desc' }"
          @change="subTableChange"
        ></ht-select>
      </ht-form-item>
      <ht-form-item label-width label="子表标题">
        <ht-input v-model="data.desc" style="width: 220px">
          <el-button
            icon="el-icon-search"
            slot="append"
            @click="editI18nMessage"
            >i18n</el-button
          >
        </ht-input>
      </ht-form-item>
      <el-button icon="icon-technology" size="mini" @click="includdingFile"
        >自定义表头</el-button
      >
      <div style="margin-top:10px;margin-bottom:10px;">
        <el-tooltip
          content="需先配置自定义对话框，实现效果：配置子表回填后会在子表上显示配置的按钮，点击后弹出对话框，选择数据将已选数据回填到子表中。"
        >
          <i class="property-tip icon-question" />
        </el-tooltip>
        <el-checkbox v-model="data.subtableBackfill">子表回填</el-checkbox>
      </div>
      <ht-load-data
        url="/form/customDialog/v1/getAll"
        requestMethod="post"
        context="form"
        @after-load-data="afterCustomDialogLoadData"
      ></ht-load-data>
      <span v-if="data.subtableBackfill">
        <div class="custDialog-div">
          <el-button
            class="custDialog-btn"
            v-if="data.customDialogjson.custDialog.alias"
            icon="icon-list2"
            size="mini"
            @click="custDialogClick"
            >设置返回值</el-button
          >
        </div>

        <ht-form-item
          label-width="100px"
          class="customQuery-inputs custDialog-item"
        >
          <template slot="label">
            <el-tooltip content="所选择的自定义查询作为选项时的绑定">
              <i class="property-tip icon-question" />
            </el-tooltip>
            <span>选择对话框</span>
          </template>
          <ht-select
            clearable
            @change="changeCustDialog"
            v-model="data.customDialogjson.custDialog.alias"
            :options="customDialogs"
            :props="{ key: 'alias', value: 'name' }"
          />
        </ht-form-item>

        <ht-form-item
          label="按钮名称"
          label-width="100px"
          class="customQuery-inputs custDialog-item"
        >
          <ht-input v-model="data.customDialogjson.name"></ht-input>
        </ht-form-item>

        <div class="custDialog-div">
          <span>按钮图标</span>
          <div
            style="float: right;
  margin-right: 15px;"
          >
            <IconDialog @selected="icons" />
          </div>
          <i
            :class="this.data.customDialogjson.icon"
            style="float: right; line-height: 28px"
          ></i>
        </div>
      </span>
      <el-dialog
        title="设置对话框返回值"
        :visible.sync="dialogcustDialogVisible"
        append-to-body
        class="urgent-text"
        :close-on-click-modal="false"
        width="600px"
      >
        <table class="form-table" cellspacing="0" cellpadding="0" border="0">
          <tbody>
            <tr class="linkageTable-tr">
              <td width="150px">返回结果字段</td>
              <td width="220px">绑定显示的属性</td>
              <td width="80px">解除绑定</td>
            </tr>

            <tr
              class="linkageTable-tr"
              v-for="(field, index) in this.data.customDialogjson.resultField"
              :key="index"
            >
              <td>{{ field.comment }}</td>
              <td>
                <ht-select
                  v-model="custDialogprop[field.comment]"
                  :options="
                    subTables.filter(
                      item => item.name === data.options.boSubEntity
                    )
                  "
                  :props="{ key: 'name', value: 'desc' }"
                  clearable
                >
                  <template slot-scope="{ options }">
                    <el-option-group
                      v-for="(group, idenx) in options"
                      :key="idenx"
                      :label="group.desc"
                    >
                      <el-option
                        v-for="item in group.children"
                        :key="item.id"
                        :label="item.desc"
                        :value="item.path + '.' + item.name"
                      ></el-option>
                    </el-option-group>
                  </template>
                </ht-select>
              </td>
              <td>
                <el-button
                  icon="el-icon-delete"
                  @click="unbind(field.comment)"
                ></el-button>
              </td>
            </tr>
          </tbody>
        </table>
        <div slot="footer" class="dialog-footer">
          <el-button type="primary" @click="custDialogOk">确 定</el-button>
          <el-button @click="dialogcustDialogVisible = false">取 消</el-button>
        </div>
      </el-dialog>
      <el-dialog
        title="自定义表头"
        :visible.sync="dialogincluddingFileVisible"
        append-to-body
        class="urgent-text"
        :before-close="includeFilesOk"
        :close-on-click-modal="false"
        width="600px"
      >
        <el-row style="height:100%">
          <textarea
            v-model="data.customHeader"
            type="textarea"
            rows="30"
            autocomplete="off"
            ref="scriptText"
            style="width: 99%;height:100%;"
          ></textarea>
        </el-row>
        <div slot="footer" class="dialog-footer">
          <el-button type="primary" @click="includeFilesOk">确 定</el-button>
          <el-button
            @click="
              dialogincluddingFileVisible = false;
              data.customHeader = '';
            "
            >取 消</el-button
          >
        </div>
      </el-dialog>
      <i18n-message-edit
        ref="i18nMessageEdit"
        :messageKey="i18nMessageKey"
        @after-save="afterSaveI18n"
      />
    </template>
    <template v-else>
      <div class="property-empty">当前布局字段没有可配置属性</div>
    </template>
    <el-dialog
      title="设置栅格布局样式"
      :visible.sync="dialogStyleVisible"
      append-to-body
      class="urgent-text"
      :before-close="includeStyleNo"
      :close-on-click-modal="false"
      width="600px"
      ><span style="color: red; "
        >编辑的只能为Style样式内容，如：border: 1px solid #ccc;</span
      >
      <el-row style="height:100%">
        <codemirror
          v-model="style"
          :options="cmStyle"
          style="width: 99%;height:100%;"
        ></codemirror>
      </el-row>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="includeStyleOk">确 定</el-button>
        <el-button @click="includeStyleNo">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import Draggable from "vuedraggable";
import IconDialog from "@/components/dialog/IconDialog.vue";
import i18nMessageEdit from "@/components/system/I18nMessageEdit";
import { Base64 } from "js-base64";
import utils from "hotent-ui/src/utils.js";

export default {
  name: "layout-property",
  components: { Draggable, IconDialog, i18nMessageEdit },
  props: ["data", "subTables", "tablefields"],
  data() {
    return {
      customDialogs: [], //对话框列表数据,
      dialogcustDialogVisible: false,
      custDialogprop: {},
      dialogincluddingFileVisible: false,
      pageBtnScriptDialog: false,
      pageBtnScriptBase: "",
      i18nMessageKey: "",
      dialogStyleVisible: false, //编写栅格布局样式对话框
      style: "", //栅格布局样式
      styleIndex: "", //栅格布局样式下标
      cmStyle: {
        value: "",
        mode: "style",
        readOnly: false,
        smartIndent: true,
        tabSize: 2,
        theme: "base16-light",
        lineNumbers: true,
        line: true
      }
    };
  },
  methods: {
    //编写栅格布局样式后取消事件
    includeStyleNo() {
      this.style = "";
      this.styleIndex = "";
      this.dialogStyleVisible = false;
    },
    //编写栅格布局样式后确认事件
    includeStyleOk() {
      if (this.style) {
        this.data.columns[this.styleIndex].style = this.style;
      }
      this.style = "";
      this.styleIndex = "";
      this.dialogStyleVisible = false;
    },
    //打开编写栅格布局样式对话框
    handleGridColumnStyle(index) {
      this.styleIndex = index;
      if (this.data.columns[index].style) {
        this.style = this.data.columns[index].style;
      } else {
        this.style = "";
      }
      this.dialogStyleVisible = true;
    },
    autoRunJSScript(type, isBnt) {
      this.BtnScriptType = type;
      let script;
      if (type == 1) {
        //下一步按钮的前置脚本
        script = this.data.options.nextBntjson.preScript;
      }
      this.pageBtnScriptDialog = true;
      if (!script) return;
      this.pageBtnScriptBase = Base64.decode(script);
    },
    pageBtnScriptDialogOk() {
      this.pageBtnScriptDialog = false;
    },
    pageBtnScriptDialogClose() {
      this.pageBtnScriptDialog = false;
    },
    pegeNextIcon(icon) {
      this.data.nextButton.icon = icon;
    },
    pegeBackIcon(icon) {
      this.data.backButton.icon = icon;
    },
    includeFilesOk() {
      this.dialogincluddingFileVisible = false;
      if (this.data.customHeader) {
        this.data.customHeader = Base64.encode(this.data.customHeader, "utf-8");
      }
    },
    includdingFile() {
      this.dialogincluddingFileVisible = true;
      this.data.customHeader = this.data.customHeader
        ? Base64.decode(this.data.customHeader, "utf-8")
        : "";
    },
    unbind(key) {
      for (var item in this.custDialogprop) {
        if (key == item) {
          this.$set(this.custDialogprop, key, "");
          delete this.custDialogprop[key];
        }
      }
    },
    editI18nMessage() {
      this.i18nMessageKey = this.data.options.subTablePath;
      this.$refs.i18nMessageEdit.handleOpen();
    },
    afterSaveI18n(data) {
      data.key = data.key.replace("$", "#");
      this.data.desc = data.key;
      this.data.desc_zh = data.desc;
    },
    // 对话框确定事件
    custDialogOk(isDialog) {
      //对话框返回值
      var mappingConf = [];
      for (var key in this.custDialogprop) {
        mappingConf.push({
          from: key,
          target: [this.custDialogprop[key]]
        });
      }
      this.data.customDialogjson.custDialog.mappingConf = mappingConf;
      this.dialogcustDialogVisible = false;
    },
    custDialogClick() {
      this.dialogcustDialogVisible = true;
      this.custDialogprop = null;
      let tempGroup = {};
      var initConf = this.data.customDialogjson;
      if (initConf.custDialog.mappingConf) {
        for (var i = 0, c; (c = initConf.custDialog.mappingConf[i++]); ) {
          if (!c) continue;
          var target = c.target;
          if (target) target = target.join(",");
          tempGroup[c.from] = target;
        }
      }
      initConf.resultField.forEach(f => {
        if (!tempGroup[f.comment]) {
          tempGroup[f.comment] = "";
        }
      });
      this.custDialogprop = tempGroup;
    },
    afterCustomDialogLoadData(data) {
      this.customDialogs = data;
    },
    icons(icon) {
      this.data.customDialogjson.icon = icon;
    },
    changeCustDialog() {
      this.custDialogprop = {};
      this.data.customDialogjson.custDialog.conditions = [];
      if (this.customDialogs.length == 0) return;
      if (this.data.customDialogjson.custDialog.alias == null) {
        this.data.customDialogjson.custDialog.conditions = [];
        return;
      }
      for (var i = 0, d; (d = this.customDialogs[i++]); ) {
        if (d.alias == this.data.customDialogjson.custDialog.alias) {
          var treeData;
          if (d.listDialog && d.listDialog.resultfield) {
            treeData = eval("(" + d.listDialog.resultfield + ")");
            this.data.customDialogjson.custDialog.type = "combiDialog";
          }
          if (d.resultfield) {
            treeData = eval("(" + d.resultfield + ")");
            this.data.customDialogjson.custDialog.type = "custDialog";
          }
          for (var q = 0, f; (f = treeData[q++]); ) {
            f.field = f.comment;
          }
          this.data.customDialogjson.resultField = treeData;
          var conditionList = eval("(" + d.conditionfield + ")");
          this.data.customDialogjson.custDialog.conditions = [];
          //只处理类型等于4的对话框参数
          if (conditionList && conditionList.length > 0) {
            for (var j = 0, c; (c = conditionList[j++]); ) {
              if (c.defaultType == "4") {
                var has = false;
                if (!has)
                  this.data.customDialogjson.custDialog.conditions.push(c);
              }
            }
          }
        }
      }
    },
    handleGridColumnRemove(index) {
      if (this.data.options.activeNames != undefined) {
        this.data.options.activeNames.remove(this.data.columns[index].idKey);
      }
      this.data.columns.splice(index, 1);
    },
    handleGridColumnAdd(type) {
      if (type == "tab") {
        this.data.columns.push({
          span: "标签页" + (this.data.columns.length + 1),
          list: []
        });
      } else if (type == "page") {
        this.data.columns.push({
          span: "分页" + (this.data.columns.length + 1),
          list: []
        });
      } else if (type == "collapse") {
        this.data.columns.push({
          span: "折叠面板" + (this.data.columns.length + 1),
          idKey: Date.parse(new Date()) + utils.getName(),
          isOpen: false,
          list: []
        });
      } else {
        this.data.columns.push({
          span: "",
          list: []
        });
      }
    },
    switchChange(item) {
      if (eval(item.isOpen)) {
        this.data.options.activeNames.push(item.idKey);
      } else {
        this.data.options.activeNames.remove(item.idKey);
      }
    },
    subTableChange(value, data) {
      this.data.name = data.name;
      this.data.list = [];
      this.data.desc = data.desc;
      this.data.options.subTablePath = data.path;
      this.data.options.relation = data.relation;
    }
  }
};
</script>
<style lang="scss" scoped>
@import "@/assets/css/form-editor.scss";

>>> .el-dialog__body {
  padding: 10px !important;
  color: #606266;
  font-size: 14px;
  word-break: break-all;
}
.column-ul {
  list-style: none;
  padding: 0;
  margin: 4px 0 0 0;
}

.column-ul li {
  margin-bottom: 5px;
}

.column-ul .icon-draggable {
  font-weight: bold;
  font-size: 18px;
  cursor: move;
  margin-right: 8px;
}

.grid-remove-button {
  margin-left: 50px;
}

.ghost {
  background: #f56c6c;
  border: 2px solid #f56c6c;
  outline-width: 0;
  height: 3px;
  box-sizing: border-box;
  font-size: 0;
  content: "";
  overflow: hidden;
  padding: 0;
}

.property-empty {
  text-align: center;
  width: 100%;
  margin-top: 150px;
  font-size: 16px;
  color: #ccc;
}
</style>
