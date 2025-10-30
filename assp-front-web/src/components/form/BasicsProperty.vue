<template>
  <el-form data-vv-scope="field" size="small" inline>
    <!-- 下拉框基本属性 -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'selectConfig')"
    >
    </template>
    <!-- 固态|动态选项配置 choiceType -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'choiceType')"
    >
      <div v-if="field.options.choiceType == 'static'">
        <table
          class="form-table choiceType-table"
          cellspacing="0"
          cellpadding="0"
          border="0"
        >
          <tbody v-if="field.ctrlType == 'autocomplete'">
            <tr class="linkageTable-tr">
              <td>选项配置</td>
              <td style="width: 60px">
                操作
                <el-button
                  class="btn-padding"
                  icon="el-icon-plus"
                  @click="field.options.options.push({ value: '' })"
                ></el-button>
              </td>
            </tr>
            <tr v-for="(item, index) in field.options.options" :key="index">
              <td>
                <el-input
                  size="mini"
                  placeholder="请填写输入建议"
                  v-model="item.value"
                ></el-input>
              </td>
              <td style="text-align: center">
                <el-button
                  class="btn-padding"
                  style="margin-left: 0px"
                  icon="el-icon-delete"
                  @click="field.options.options.remove(item)"
                ></el-button>
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr class="linkageTable-tr">
              <!-- TODO: -->
              <td>选项标签</td>
              <td style="width: 160px">
                勾选可用下拉选项值
              </td>
              <td style="width: 80px" v-if="!field.options.fromDicType">
                添加
                <el-button
                  class="btn-padding"
                  icon="el-icon-plus"
                  :disabled="disabled"
                  @click="handleAddSelectOptions"
                ></el-button>
              </td>
            </tr>
            <template v-if="field.options.fromDicType">
              <!-- 如果配置了字典来源，则数据从字典来源获取 -->
              <tr v-for="(item, index) in ucDicData" :key="index">
                <td>
                  {{ item.label }}
                </td>
                <td style="text-align: center">
                  <el-checkbox
                    :disabled="disabled"
                    v-model="item.isShow"
                  ></el-checkbox>
                </td>
              </tr>
            </template>
            <template v-else>
              <tr v-for="(item, index) in field.options.options" :key="index">
                <td>
                  {{ item.value }}
                </td>
                <td style="text-align: center">
                  <el-checkbox
                    :disabled="disabled"
                    v-model="item.isShow"
                  ></el-checkbox>
                </td>
                <td style="text-align: center;">
                  <el-button
                    size="mini"
                    type="danger"
                    :disabled="!isEntityFiled"
                    icon="el-icon-delete"
                    @click="field.options.options.splice(index, 1)"
                  ></el-button>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </template>

    <!-- 日期控件配置 -->
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'date')">
      <ht-form-item label="指定日期格式" label-width>
        <ht-select
          :options="[
            { key: 'yyyy-MM-dd', value: 'yyyy-MM-dd' },
            { key: 'yyyy 年 MM 月 dd 日', value: 'yyyy 年 MM 月 dd 日' },
            { key: 'yyyy-M-d H:m:s', value: 'yyyy-M-d H:m:s' },
            { key: 'yyyy-MM-dd HH:mm:ss', value: 'yyyy-MM-dd HH:mm:ss' },
            { key: 'HH:mm:ss', value: 'HH:mm:ss' }
          ]"
          v-model="field.options.inputFormat"
          placeholder="请选择日期格式"
        />
      </ht-form-item>
    </template>

    <!-- 是否分页显示 目前只有相关流程用到  isPaging-->
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'isPaging')">
      <ht-form-item label-width="100px">
        <el-checkbox v-model="field.options.isPaging">是否分页</el-checkbox>
        <span style="margin-left: 96px"></span>
        <ht-form-item
          v-if="field.options.isPaging"
          label="分页大小"
          label-width="100px"
        >
          <el-input-number
            v-model="field.options.pageSize"
            placeholder="分页大小"
            controls-position="right"
            :min="10"
            :max="1000"
            :step="10"
          ></el-input-number>
        </ht-form-item>
      </ht-form-item>
    </template>
    <!-- 选择器设置  selector-->
    <template
      v-if="false && isBasicsProperty(field.options.basicsProperty, 'selector')"
    >
      <ht-form-item
        label="选择器设置"
        label-width="100px"
        class="customQuery-inputs"
      >
        <ht-select
          @change="changeFieldBind"
          v-model="field.options.selector.type.alias"
          :options="selectors"
          validate="required"
          :props="{ key: 'alias', value: 'name' }"
        />
      </ht-form-item>
      <div>
        <el-checkbox
          v-if="field.options.selector.type.alias"
          v-model="field.options.selector.isSingle"
          >单选
        </el-checkbox>
        <el-checkbox
          v-if="'eip-user-selector' == field.options.selector.type.alias"
          v-model="field.options.selector.selectCurrent"
          >当前用户
        </el-checkbox>
        <el-checkbox
          v-if="'eip-org-selector' == field.options.selector.type.alias"
          v-model="field.options.selector.selectCurrent"
          >当前组织
        </el-checkbox>
        <el-checkbox
          v-if="'eip-post-selector' == field.options.selector.type.alias"
          v-model="field.options.selector.selectCurrent"
          >当前岗位
        </el-checkbox>
        <el-checkbox
          v-if="'eip-shop-selector' == field.options.selector.type.alias"
          v-model="field.options.selector.isInvented"
          >是否虚拟门店
        </el-checkbox>
        <ht-form-item
          v-if="'eip-shop-selector' == field.options.selector.type.alias"
          label="字段名"
          label-width
        >
          <ht-input
            v-model="field.options.selector.labelName"
            placeholder="请输入字段名"
          ></ht-input>
        </ht-form-item>
      </div>
      <div
        v-if="field.options.bind && field.options.bind.length > 0"
        class="basics-property"
      >
        <H3 style="margin-bottom: 0px">
          <el-tooltip
            content="选择器的返回值绑定的属性，选择器控件绑定的属性不能作为返回值绑定"
          >
            <i class="property-tip icon-question" />
          </el-tooltip>
          返回值
        </H3>
        <ht-form-item
          :label="bind.value"
          label-width="100px"
          class="customQuery-inputs"
          v-for="(bind, index) in field.options.bind"
          :key="index"
        >
          <ht-select
            v-model="bind.jsonPath"
            :options="allBoData"
            :props="{ key: 'name', value: 'desc' }"
          >
            <template slot-scope="{ options }">
              <el-option key="0" label="请选择" :value="''" />
              <el-option-group
                v-for="(group, idenx) in options"
                :key="idenx"
                :label="group.desc"
              >
                <el-option
                  v-for="item in group.children"
                  :disabled="item.name == field.name"
                  :key="item.id"
                  :label="item.desc"
                  :value="item.path + '.' + item.name"
                ></el-option>
              </el-option-group>
            </template>
          </ht-select>
        </ht-form-item>
      </div>
    </template>

    <!-- 对话框基本属性  custDialog -->
    <template
      v-if="
        false && isBasicsProperty(field.options.basicsProperty, 'custDialog')
      "
    >
      <div class="custDialog-div">
        <span>对话框设置</span>
        <el-button
          class="custDialog-btn"
          v-if="field.options.customDialogjson.custDialog.alias"
          icon="icon-list2"
          size="mini"
          @click="custDialogClick"
          >设置返回值
        </el-button>
      </div>
      <ht-form-item label-width="190px">
        <template slot="label">
          <el-tooltip content="是否显示输入框">
            <i class="property-tip icon-question" />
            <el-checkbox
              v-model="field.options.customDialogjson.isShowInput"
              @change="changeCustDialog"
              >是否显示输入框
            </el-checkbox>
          </el-tooltip>
        </template>
      </ht-form-item>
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
          v-model="field.options.customDialogjson.custDialog.alias"
          :options="customDialogs"
          :props="{ key: 'alias', value: 'name' }"
        />
      </ht-form-item>
      <ht-form-item
        label="按钮名称"
        label-width="100px"
        class="customQuery-inputs custDialog-item"
      >
        <ht-input v-model="field.options.customDialogjson.name"></ht-input>
      </ht-form-item>

      <!-- <div class="custDialog-div">
        <span>按钮图标</span>
        <div style="float: right; margin-right: 15px">
          <IconDialog @selected="icons" />
        </div>
      </div> -->
      <div
        class="basics-property"
        v-if="
          field.options.customDialogjson.custDialog.conditions &&
            field.options.customDialogjson.custDialog.conditions.length > 0
        "
      >
        <ht-form-item label label-width>
          <template slot="label">
            <el-tooltip content="自定义查询需要的参数传入">
              <i class="property-tip icon-question" />
            </el-tooltip>
            <span>参数绑定</span>
          </template>
        </ht-form-item>
      </div>
      <table
        v-if="
          field.options.customDialogjson.custDialog.conditions &&
            field.options.customDialogjson.custDialog.conditions.length > 0
        "
        class="form-table custDialog-table"
        cellspacing="0"
        cellpadding="0"
        border="0"
      >
        <tbody>
          <tr class="linkageTable-tr">
            <td width="70px;">参数名</td>
            <td width="150px;">取值对象</td>
            <td>
              默认值{{ field.options.customDialogjson.custDialog.conditions }}
            </td>
          </tr>
          <tr
            class="linkageTable-tr"
            v-for="(condition, index) in field.options.customDialogjson
              .custDialog.conditions"
            :key="index"
          >
            <td>{{ condition.comment }}</td>
            <td>
              <ht-select
                v-model="condition.bind"
                :options="allBoData"
                :props="{ key: 'name', value: 'desc' }"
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
              <ht-input
                v-model="condition.defaultValue"
                placeholder="默认值"
              ></ht-input>
              <el-checkbox v-model="condition.isScript">脚本取值</el-checkbox>
            </td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- 关联数据设置  relation -->
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'relation')">
      <div class="custDialog-div">
        <span>关联数据设置</span>
        <el-button
          class="custDialog-btn"
          v-if="field.options.customQuery.alias"
          icon="icon-list2"
          size="mini"
          @click="custDialogClick"
          >设置返回值
        </el-button>
      </div>
      <div
        class="customQuery-inputs custDialog-item"
        style="margin-right: 15px"
      >
        <ht-select
          clearable
          @change="setCurrentCustomQuery()"
          v-model="field.options.customQuery.alias"
          :options="customQuerys"
          :props="{ key: 'alias', value: 'name' }"
        />
      </div>

      <ht-form-item
        label
        label-width
        v-if="field.options.bind && field.options.bind.length > 0"
        class="basics-property"
      >
        <template slot="label">
          <el-tooltip content="自定义查询需要的参数传入">
            <i class="property-tip icon-question" />
          </el-tooltip>
          <span>参数绑定</span>
        </template>
        <ht-form-item
          :label="bind.comment"
          label-width="80px"
          class="customQuery-inputs"
          v-for="(bind, index) in field.options.bind"
          :key="index"
        >
          <ht-select
            clearable
            v-model="bind.fieldPath"
            :options="allBoData"
            :props="{ key: 'name', value: 'desc' }"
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
        </ht-form-item>
      </ht-form-item>

      <ht-form-item label label-width class="basics-property">
        <template slot="label">
          <el-tooltip content="返回值作为选项时的绑定">
            <i class="property-tip icon-question" />
          </el-tooltip>
          <span>选项绑定</span>
        </template>
        <ht-form-item label="值" label-width="37px" class="customQuery-inputs">
          <ht-select
            :validate="{ required: true }"
            clearable
            style="width: 103px"
            v-model="field.options.customQuery.valueBind"
            :options="field.options.customQuery.resultfield"
            :props="{ key: 'comment', value: 'comment' }"
          />
        </ht-form-item>
        <ht-form-item
          label="标签"
          label-width="50px"
          class="customQuery-inputs"
        >
          <ht-select
            :validate="{ required: true }"
            clearable
            style="width: 110px"
            v-model="field.options.customQuery.labelBind"
            :options="field.options.customQuery.resultfield"
            :props="{ key: 'comment', value: 'comment' }"
          />
        </ht-form-item>
      </ht-form-item>

      <!-- 获取关联数据选项列表-->
      <el-dialog
        title="设置关联数据返回值"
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
              v-for="(field, index) in field.options.customQuery.resultfield"
              :key="index"
            >
              <td>{{ field.comment }}</td>
              <td>
                <ht-select
                  v-model="custDialogprop[field.comment]"
                  :options="allBoData"
                  :props="{ key: 'name', value: 'desc' }"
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
                        :value="item.tableName + '.' + item.name"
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
    </template>

    <!-- 文件上传 fileupload -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'fileupload')"
    >
      <H3 style="margin-bottom: 0px">文件上传</H3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <!-- <template slot="label">
          <el-checkbox v-model="field.options.file.multiple"
            >是否多选</el-checkbox
          >
        </template> -->
        <ht-form-item
          v-if="field.options.file.multiple"
          class="custDialog-item"
          label="最多上传个数"
          label-width="100px"
        >
          <el-input-number
            style="width: 200px"
            v-model="field.options.file.limit"
            value="5"
            placeholder="最多上传个数"
            controls-position="right"
            :disabled="disabled"
            :min="1"
            :max="50"
          ></el-input-number>
        </ht-form-item>
      </ht-form-item>
      <!-- <h3 style="margin-bottom: 0px">附件模板下载地址</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <ht-input
          v-model="field.options.templateUrl"
          placeholder="/excel/培训签到模板.xlsx"
        ></ht-input>
      </ht-form-item>
      <H3 style="margin-bottom: 0px">支持的类型</H3>
      <el-checkbox
        :indeterminate="isIndeterminate"
        v-model="checkAllUpLoadAccept"
        @change="handleCheckAllUpLoadAcceptChange"
        >全选</el-checkbox
      >
      <el-checkbox-group
        v-model="field.options.file.accept"
        class="file-checkbox"
        @change="handleCheckedUpLoadAcceptChange"
      >
        <el-checkbox
          v-for="accept in upLoadAcceptList"
          :label="accept"
          :key="accept"
          >{{ accept }}</el-checkbox
        >
      </el-checkbox-group>
      <H3 style="margin-bottom: 0px">附件扩展属性配置</H3>
      <ht-form-item
        label-width="50px"
        class="custDialog-item"
        :label="conf.name"
        v-for="(conf, index) in field.options.propConf"
        :key="index"
      >
        <ht-input v-model="conf.desc"></ht-input>
        <el-checkbox v-model="conf.requried" style="margin-left: 3px"
          >必填</el-checkbox
        >
      </ht-form-item> -->
    </template>

    <!-- 手机端文件上传 mobilefileupload -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'mobilefileupload')"
    >
      <H3 style="margin-bottom: 0px">手机端文件上传</H3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <template slot="label">
          <el-checkbox v-model="field.options.file.multiple"
            >是否多选</el-checkbox
          >
        </template>
      </ht-form-item>
      <h3 style="margin-bottom: 0px">文件目录</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <ht-input
          v-model="field.options.file.businessType"
          placeholder="请输入文件上传目录名"
        ></ht-input>
      </ht-form-item>
      <h3 style="margin-bottom: 0px">文件副目录</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <ht-input
          v-model="field.options.file.fuFileCatelog"
          placeholder="请输入文件上传副目录名"
        ></ht-input>
      </ht-form-item>
      <h3 style="margin-bottom: 0px">文件数量</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <el-input-number
          style="width: 200px"
          v-model="field.options.file.limit"
          value="20"
          placeholder="文件数量"
          controls-position="right"
          :min="1"
          :max="200"
        ></el-input-number>
      </ht-form-item>
      <h3 style="margin-bottom: 0px">文件大小</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <el-input-number
          style="width: 200px"
          v-model="field.options.file.fileMaxSize"
          value="100"
          placeholder="文件大小"
          controls-position="right"
          :min="1"
          :max="200"
        ></el-input-number>
      </ht-form-item>
      <H3 style="margin-bottom: 0px">附件弹窗类型</H3>
      <el-checkbox-group
        v-model="field.options.file.fileUploadType"
        class="file-checkbox"
      >
        <el-checkbox
          v-for="accept in upLoadTypeList"
          :label="accept.name"
          :key="accept.code"
          >{{ accept.name }}</el-checkbox
        >
      </el-checkbox-group>
      <H3 style="margin-bottom: 0px">支持的类型</H3>
      <el-checkbox-group
        v-model="field.options.file.accept"
        class="file-checkbox"
      >
        <el-checkbox
          v-for="accept in mobileUpLoadAcceptList"
          :label="accept"
          :key="accept"
          >{{ accept }}</el-checkbox
        >
      </el-checkbox-group>
    </template>

    <!--属性文本内容 textValue -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'textValue')"
    >
      <H3 style="margin-bottom: 0px">文本内容</H3>
      <vue-ueditor-wrap
        v-if="isEntityFiled"
        v-model="field.options.textValue"
        :config="config"
      ></vue-ueditor-wrap>
      <p v-else v-html="field.options.textValue"></p>
    </template>

    <!-- 统计函数 -->
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'currency')">
      <h4>数字设置</h4>
      <ht-form-item label="最小值" label-width="100px">
        <ht-input
          :disabled="!isEntityFiled && !field.options.canEdit"
          v-model="field.options.min"
          placeholder="最小值"
          controls-position="right"
          type="number"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="最大值" label-width="100px">
        <ht-input
          :disabled="!isEntityFiled && !field.options.canEdit"
          v-model="field.options.max"
          placeholder="最大值"
          controls-position="right"
          type="number"
        ></ht-input>
      </ht-form-item>
      <!-- <ht-form-item label="步长" label-width="100px">
        <ht-input
          v-model="field.options.step"
          placeholder="步长"
          controls-position="right"
          type="number"
        ></ht-input>
      </ht-form-item> -->

      <!-- <ht-form-item label="小数位" label-width="100px">
        <ht-input
          v-model="field.options.decimalDigits"
          placeholder="小数位"
          controls-position="right"
          :min="0"
          :max="field.options.maxDecimalDigits"
          type="number"
        ></ht-input>
      </ht-form-item> -->
      <ht-form-item label="保留2位小数" label-width="100px">
        <ht-select
          :disabled="!isEntityFiled && !field.options.canEdit"
          v-model="field.options.decimalDigits"
          placeholder="小数位"
          :options="[
            {
              value: 2,
              name: '是'
            },
            {
              value: 0,
              name: '否'
            }
          ]"
          :props="{ key: 'value', value: 'name' }"
        ></ht-select>
      </ht-form-item>
      <ht-form-item label="单位" label-width="100px">
        <el-select
          v-model="field.options.company"
          filterable
          allow-create
          clearable
          default-first-option
          placeholder="请选择(其他输入即可)"
        >
          <el-option
            v-for="(item, index) in companys"
            :key="index"
            :label="item.label"
            :value="item.label"
          ></el-option>
        </el-select>
      </ht-form-item>

      <!-- <ht-form-item label="格式化显示设置" label-width="100px">
        <el-checkbox-button v-model="field.options.filterthousandBit"
          >千分位</el-checkbox-button
        >
        <el-checkbox-button v-model="field.options.filtercurrency"
          >货币(大写)</el-checkbox-button
        >
      </ht-form-item> -->
    </template>
    <!-- 文本长度 -->
    <template
      v-if="
        isBasicsProperty(field.options.basicsProperty, 'input') ||
          field.ctrlType === 'textarea'
      "
    >
      <ht-form-item label="输入字数" label-width>
        <!-- <ht-input
          :disabled="!isEntityFiled && !field.options.canEdit"
          v-model="maxLength"
          controls-position="right"
          :min="0"
          type="number"
        ></ht-input> -->
        {{ maxLength }}
      </ht-form-item>
    </template>

    <!-- 图片 -->
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'img')">
      <ht-form-item label-width="200px">
        <template slot="label">
          <el-tooltip content="可以上传本地图片和输入网络图片地址">
            <i class="property-tip icon-question" />
          </el-tooltip>
          <span>图片配置</span>
        </template>
        <el-row>
          <el-col :span="10">图片地址</el-col>
          <el-col :span="14">
            <el-checkbox v-model="field.options.isDisplay"
              >本地上传</el-checkbox
            >
          </el-col>
        </el-row>
        <el-row v-show="field.options.isDisplay">
          <el-col :span="24">
            <img-file-upload v-model="field.options.fileJson"></img-file-upload>
          </el-col>
        </el-row>
        <el-row v-show="!field.options.isDisplay">
          <el-col :span="24" v-if="!field.options.isDisplay">
            <ht-input
              type="textarea"
              :rows="8"
              v-model="field.options.imgSrc"
            ></ht-input>
          </el-col>
        </el-row>
      </ht-form-item>

      <ht-form-item>
        <template slot="label">
          <el-tooltip content="默认为原始图片宽高">
            <i class="property-tip icon-question" />
          </el-tooltip>
          <span>图片宽高</span>
        </template>
        <ht-input
          v-model="field.options.size.width"
          placeholder="宽度：默认图片宽度"
          :min="0"
          type="number"
          style="width: 150px; float: left"
        />
        <ht-input
          v-model="field.options.size.height"
          type="number"
          :min="0"
          placeholder="高度：默认图片高度"
          style="width: 150px"
        />
      </ht-form-item>
    </template>

    <!--数据字典基本配置 dic -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'dicConfig')"
    >
      <H3 style="margin-bottom: 0px">数据字典</H3>
      <div class="customQuery-inputs">
        <el-input v-model="field.options.dic"></el-input>
      </div>
      <ht-form-item>
        <el-checkbox-group size="mini" v-model="field.options.filterable">
          <el-checkbox-button label="filterable"
            >字典是否可搜索</el-checkbox-button
          >
        </el-checkbox-group>
      </ht-form-item>
    </template>

    <!--开关配置 switch -->
    <template v-if="isBasicsProperty(field.ctrlType, 'switch')">
      <ht-form-item label="打开时的值">
        <el-input
          v-model="field.options.activeValue"
          @input="field.options.defaultValue = field.options.activeValue"
        />
      </ht-form-item>
      <ht-form-item label="关闭时的值">
        <el-input v-model="field.options.inactiveValue" />
      </ht-form-item>
      <ht-form-item label="打开时文字描述">
        <el-input v-model="field.options.activeText" />
      </ht-form-item>
      <ht-form-item label="关闭时文字描述">
        <el-input v-model="field.options.inactiveText" />
      </ht-form-item>
    </template>
  </el-form>
</template>

<script>
import ValidataProperty from "@/components/form/ValidataProperty.vue";
import ImgFileUpload from "@/components/common/ImgFileUpload.vue";
import ucApi from "@/api/uc";
import HtFormItem from "@third-part/hotent-ui/src/components/common/HtFormItem";
import AddOptions from "@/views/marketSubsidy/components/AddOptions";

export default {
  name: "basics-property",
  props: [
    "data",
    "mainBoFields",
    "boDefData",
    "allBoData",
    "isEntityFiled",
    "disabled"
  ],
  components: {
    HtFormItem,
    ImgFileUpload,
    ValidataProperty
  },
  data() {
    return {
      maxLength: null,
      field: this.data,
      customQuerys: [],
      // fields: [],
      dialogLinkageVisible: false, //联动设置对话框
      companys: [
        {
          label: "m"
        },
        {
          label: "m²"
        },
        {
          label: "元"
        }
      ],
      linkage: [
        {
          value: "",
          effect: [
            {
              validateObj: {
                fieldPath: this.data.fieldPath,
                options: {
                  validateList: [],
                  validate: "",
                  validateType:
                    "confirmed|email|regex|min|max|min_value|max_value|isAfter|isBefore|isStart|isEnd|numeric|between|is|digits|mobile|required|alpha_spaces|alpha_dash|alpha_num|alpha|method"
                }
              }
            }
          ]
        }
      ], //联动表达式
      items: [
        //联动校验显示隐藏
        { key: "n", value: "隐藏" },
        { key: "w", value: "显示" },
        { key: "b", value: "必填" }
      ],
      selectors: [
        //选择器数组
      ],
      dialogcustDialogVisible: false, //对话框
      customDialogs: [], //对话框列表数据
      custDialogprop: {}, //对话框返回值对象
      config: {
        initialFrameHeight: 240,
        toolbars: [
          [
            "source", //原代码
            "bold", //加粗
            "indent", //首行缩进
            "italic", //斜体
            "underline", //下划线
            "strikethrough", //删除线
            "subscript", //下标
            "fontborder", //字符边框
            "superscript", //上标
            "formatmatch", //格式刷
            "fontfamily", //字体
            "fontsize", //字号
            "justifyleft", //居左对齐
            "justifycenter", //居中对齐
            "justifyright", //居右对齐
            "justifyjustify", //两端对齐
            "insertorderedlist", //有序列表
            "insertunorderedlist", //无序列表
            "lineheight", //行间距
            "forecolor" //字体颜色
          ]
        ],
        // 初始容器宽度
        initialFrameWidth: "100%",
        allowDivTransToP: false,
        enableAutoSave: false,
        readonly: false
      },
      isIndeterminate: true,
      checkAllUpLoadAccept: false,
      upLoadAcceptList: [
        "jpg",
        "jpeg",
        "png",
        "bmp",
        "pdf",
        "JPG",
        "JPEG",
        "PBG",
        "BMP",
        "PDF",
        "doc",
        "docx",
        "xls",
        "xlsx",
        "ppt",
        "pptx",
        "rtf",
        "txt",
        "zip",
        "rar",
        "vsd",
        "dwg",
        "flv",
        "swf",
        "mkv",
        "avi",
        "rm",
        "rmvb",
        "mpeg",
        "mpg",
        "ogg",
        "ogv",
        "mov",
        "wmv",
        "mp4",
        "webm",
        "mp3",
        "wav",
        "mid"
      ], //附件上传支持的类型
      textValue: "", //属性文本值
      // dialogCountVisible: false, //数字统计框
      ucDicData: [],
      upLoadTypeList: [
        {
          code: "camera",
          name: "打开相机"
        },
        {
          code: "video",
          name: "视频录像"
        },
        {
          code: "pickImg",
          name: "选择相册图片"
        },
        {
          code: "pickVideo",
          name: "选择相册视频"
        }
      ],
      mobileUpLoadAcceptList: [
        "jpg",
        "jpeg",
        "png",
        "gif",
        "JPG",
        "JPEG",
        "PNG",
        "GIF",
        "mp4",
        "mp3",
        "MP4",
        "MP3"
      ] // 手机端附件上传类型
    };
  },
  methods: {
    handleAddSelectOptions() {
      AddOptions().then(form => {
        const optionList = form.reduce((prev, next) => {
          if (!this.field.options.options.some(x => x.value === next.val)) {
            prev.push({
              key: next.val,
              value: next.val,
              isShow: true
            });
          }
          return prev;
        }, []);
        this.field.options.options.push(...optionList);
      });
    },
    handleCheckAllUpLoadAcceptChange(val) {
      this.field.options.file.accept = val ? this.upLoadAcceptList : [];
      this.isIndeterminate = false;
    },
    handleCheckedUpLoadAcceptChange(value) {
      let checkedCount = value.length;
      this.checkAllUpLoadAccept = checkedCount === this.upLoadAcceptList.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.upLoadAcceptList.length;
    },
    //按钮控件如果选择了不显示输入框,可以不用绑定属性
    // clickNoBindModel(value) {
    //   if (!value) {
    //     this.field.options.noBindModel = true;
    //     this.field.noTitle = true;
    //     this.field.noPlaceholder = true;
    //     this.field.noTooltip = true;
    //   } else {
    //     this.field.options.noBindModel = false;
    //     this.field.noTitle = false;
    //     this.field.noPlaceholder = false;
    //     this.field.noTooltip = false;
    //   }
    // },
    icons(icon) {
      if (this.field.ctrlType == "button") {
        this.field.options.bindEventjson.icon = icon;
      } else {
        this.field.options.customDialogjson.icon = icon;
      }
    },
    //对话框返回值解除绑定事件
    unbind(key) {
      for (var item in this.custDialogprop) {
        if (key == item) {
          this.$set(this.custDialogprop, key, "");
          delete this.custDialogprop[key];
        }
      }
    },
    //对话框change事件
    changeCustDialog() {
      this.custDialogprop = {};
      this.field.options.customDialogjson.custDialog.conditions = [];
      this.field.options.customDialogjson.custDialog.mappingConf = [];
      if (this.customDialogs.length == 0) return;
      if (this.field.options.customDialogjson.custDialog.alias == null) {
        this.field.options.customDialogjson.custDialog.conditions = [];
        return;
      }
      for (var i = 0, d; (d = this.customDialogs[i++]); ) {
        if (d.alias == this.field.options.customDialogjson.custDialog.alias) {
          var treeData;
          if (d.listDialog && d.listDialog.resultfield) {
            treeData = eval("(" + d.listDialog.resultfield + ")");
            this.field.options.customDialogjson.custDialog.type = "combiDialog";
          }
          if (d.resultfield) {
            treeData = eval("(" + d.resultfield + ")");
            this.field.options.customDialogjson.custDialog.type = "custDialog";
          }
          for (var q = 0, f; (f = treeData[q++]); ) {
            f.field = f.comment;
          }
          this.field.options.customDialogjson.resultField = treeData;
          var conditionList = eval("(" + d.conditionfield + ")");
          this.field.options.customDialogjson.custDialog.conditions = [];
          //只处理类型等于4的对话框参数
          if (conditionList && conditionList.length > 0) {
            for (var j = 0, c; (c = conditionList[j++]); ) {
              if (c.defaultType == "4") {
                var has = false;
                if (!has)
                  this.field.options.customDialogjson.custDialog.conditions.push(
                    c
                  );
              }
            }
          }
        }
      }
    },
    custDialogClick() {
      this.dialogcustDialogVisible = true;
      var initConf = this.field.options.customDialogjson.custDialog.mappingConf;
      if (initConf) {
        for (var i = 0, c; (c = initConf[i++]); ) {
          if (!c) continue;
          var target = c.target;
          if (target) target = target.join(",");
          this.custDialogprop[c.from] = target;
        }
      }
    },
    changeFieldBind() {
      if (
        !this.field ||
        !this.field.options ||
        !this.field.options.selector ||
        !this.field.options.selector.type
      )
        return;
      var alias = this.field.options.selector.type.alias,
        oldBind = this.field.options.bind;
      if (!alias) {
        delete this.field.options;
        return;
      }
      if (
        oldBind &&
        oldBind.length > 0 &&
        this.field.options.bind[0].alias == alias
      )
        return;
      var keyValues = [];
      for (var i = 0; i < this.selectors.length; i++) {
        if (alias == this.selectors[i].alias) {
          var fields = this.selectors[i].fields;
          for (var j = 0; j < fields.length; j++) {
            keyValues.push({
              alias: alias,
              key: fields[j].key,
              value: fields[j].value
            });
          }
        }
      }
      this.field.options.bind = [];
      this.field.options.bind = keyValues;
    },
    linkageOk() {
      if (this.field.ctrlType == "select") {
        this.linkage.forEach(column => {
          column.effect.forEach(effects => {
            if (effects.type && effects.target) {
              this.dialogLinkageVisible = false;
              Object.assign(this.field.options.linkage, this.linkage);
            } else {
              this.$message({ message: "请将信息填写完整", type: "warning" });
            }
          });
        });
      } else {
        this.dialogLinkageVisible = false;
        Object.assign(this.field.options.linkage, this.linkage);
      }
    },

    //选择单选或复选的动态选项
    setCurrentCustomQuery() {
      const _this = this;
      this.customQuerys.forEach(item => {
        if (this.field.options.customQuery.alias == item.alias) {
          if (typeof item.conditionfield == "string") {
            item.conditionfield = JSON.parse(item.conditionfield); //parseToJson(item.customQuery.conditionfield);
            item.resultfield = JSON.parse(item.resultfield); // parseToJson(item.customQuery.resultfield);
          }
          //把当前对象克隆一份到控件属性配置
          Object.assign(_this.field.options.customQuery, item);
        }
      });
      //删除掉无效的参数
      var bind = [];
      this.field.options.customQuery.conditionfield.forEach(item => {
        if (item.defaultType == 1) {
          bind.push(item);
        }
      });
      this.field.options.bind = bind;
      //切换关联数据设置项或下拉框动态值 同时清空绑定返回值、参数绑定、选项绑定
      this.custDialogprop = {};
      this.field.options.gangedBind = {};
      this.field.options.customQuery.valueBind = "";
      this.field.options.customQuery.labelBind = "";
      if (this.field.options.customQuery.conditionfield) {
        this.field.options.customQuery.conditionfield.forEach(element => {
          this.$set(element, "fieldPath", "");
        });
      }
    },
    //判断控件是否有特殊基础属性
    isBasicsProperty(basicsProperty, alias) {
      if (basicsProperty && alias) {
        const basicsPropertys = basicsProperty.split("|");
        if (basicsPropertys.includes(alias)) {
          return true;
        } else {
          return false;
        }
      }
      return false;
    },
    updateCustDialogprop() {
      this.$forceUpdate();
    },
    renderMaxLength() {
      if (["input", "textarea"].includes(this.field.ctrlType)) {
        const index = this.field.options.validateList.findIndex(_ => {
          return _.key === "max";
        });
        if (index > -1) {
          this.maxLength = +this.field.options.validateList[index].value;
        }
      }
    }
  },
  watch: {
    data(val) {
      this.field = val;
      this.renderMaxLength();
    },
    field: {
      handler(val) {
        this.$emit("update:data", val);
      },
      deep: true
    },
    ucDicData: {
      handler(val) {
        if (this.field.options.fromDicType) {
          let selectedList = (val || [])
            .filter(x => x.isShow === true)
            .map(item => {
              return {
                key: item.value,
                value: item.label,
                isShow: true
              };
            });
          this.field.options.options = selectedList;
        }
      },
      deep: true
    }
  },
  mounted() {
    this.renderMaxLength();
    if (this.field.options && this.field.options.fromDicType) {
      ucApi.getUcDic([this.field.options.fromDicType]).then(res => {
        let ucDicData = res.map(item => {
          const _dicItem = {
            label: item.label,
            value: item.value,
            effective: item.effective,
            isShow: this.field.options.options.some(x => x.key === item.value)
          };
          return _dicItem;
        });
        if (!this.disabled) {
          this.ucDicData = ucDicData.filter(list => list.effective === 1);
        } else {
          this.ucDicData = ucDicData;
        }
      });
    }
  }
};
</script>
<style lang="scss" scoped>
.btn-radio > .el-radio-button__inner {
  padding: 5px;
}

.btn-padding {
  padding: 5px;
}

.btn-radio {
  margin-left: 14px;
}

.btn-radio > .el-radio-button__inner {
  padding: 5px;
}

.choiceType-table td {
  padding: 3px;
}

.customQuery-inputs > .inputs,
.customQuery-inputs > .inputs .el-select {
  width: 100%;
}

.basics-property .el-form-item {
  margin-bottom: 0px;
}

.linkageTable-tr td {
  text-align: center;
}

.basics-property > .el-form-item {
  margin-bottom: 0px;
}

.basics-label > .el-form-item__label {
  text-align: center;
}

.custDialog-div {
  height: 28px;
  line-height: 28px;
  margin-bottom: 3px;
}

.custDialog-div .custDialog-btn {
  float: right;
  margin-right: 15px;
}

.custDialog-table td {
  padding: 5px;
}

> .custDialog-item {
  margin-bottom: 5px;
}

.file-checkbox .el-checkbox {
  margin-right: 10px;
}

code {
  background-color: #f9f2f4;
  border-radius: 4px;
  color: #ca4440;
  font-size: 90%;
  padding: 2px 4px;
  white-space: nowrap;
}
</style>
