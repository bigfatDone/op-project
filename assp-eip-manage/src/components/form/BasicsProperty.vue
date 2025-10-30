<template>
  <el-form data-vv-scope="field" size="small" inline>
    <!-- 下拉框基本属性 -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'selectConfig')"
    >
      <ht-form-item label label-width="100px">
        <el-checkbox-button
          v-model="field.isMultiple"
          label="isMultiple"
          v-if="
            field.ctrlType != 'eip-cascader' && field.ctrlType != 'autocomplete'
          "
          >是否多选
        </el-checkbox-button>
        <el-checkbox-button
          v-model="field.options.checked"
          :label="true"
          v-if="
            field.ctrlType != 'eip-cascader' && field.ctrlType != 'autocomplete'
          "
          >默认选中
        </el-checkbox-button>
        <el-checkbox-button
          v-model="field.options.filterable"
          label="filterable"
          v-if="
            field.ctrlType != 'eip-cascader' && field.ctrlType != 'autocomplete'
          "
          >是否可搜索
        </el-checkbox-button>
        <el-checkbox-button
          v-if="field.options.filterable && field.ctrlType != 'dropdown'"
          v-model="field.options.allowCreate"
          label="allowCreate"
          >是否可创建条目
        </el-checkbox-button>
      </ht-form-item>
    </template>

    <!-- 固态|动态选项配置 choiceType -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'choiceType')"
    >
      <ht-form-item
        label="选项配置"
        label-width="100px"
        style="margin-bottom:0px;margin-right:0px;"
      >
        <el-checkbox
          v-if="
            field.options.type == 'radio' || field.options.type == 'checkbox'
          "
          v-model="field.options.inline"
        >
          换行显示
          <el-tooltip content="是否换行显示">
            <i class="property-tip icon-question" />
          </el-tooltip>
        </el-checkbox>
        <span v-else style="margin-left:96px"></span>
        <el-radio-group
          @change="dynamicClick"
          v-model="field.options.choiceType"
          size="mini"
          class="btn-radio"
        >
          <el-radio-button
            label="static"
            :disabled="
              field.ctrlType == 'cascader' ||
                field.ctrlType == 'dropdown' ||
                field.ctrlType == 'eip-cascader'
            "
            >固定选项
          </el-radio-button>
          <el-radio-button label="dynamic">动态选项</el-radio-button>
        </el-radio-group>
      </ht-form-item>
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
              <td style="width: 60px;">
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
              <td style="text-align: center;">
                <el-button
                  class="btn-padding"
                  style="margin-left:0px;"
                  icon="el-icon-delete"
                  @click="field.options.options.remove(item)"
                ></el-button>
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr class="linkageTable-tr">
              <td style="width: 100px;">选项值</td>
              <td>选项标签</td>
              <td style="width: 60px;">
                操作
                <el-button
                  class="btn-padding"
                  icon="el-icon-plus"
                  @click="field.options.options.push({ key: '', value: '' })"
                ></el-button>
              </td>
            </tr>
            <tr v-for="(item, index) in field.options.options" :key="index">
              <td>
                <el-input
                  size="mini"
                  placeholder="选项值"
                  v-model="item.key"
                ></el-input>
              </td>
              <td>
                <el-input
                  size="mini"
                  placeholder="选项标签"
                  v-model="item.value"
                ></el-input>
              </td>
              <td style="text-align: center;">
                <el-button
                  class="btn-padding"
                  style="margin-left:0px;"
                  icon="el-icon-delete"
                  @click="field.options.options.remove(item)"
                ></el-button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div
        v-if="field.options.choiceType == 'dynamic'"
        class="customQuery-inputs"
      >
        <!-- 获取单选复选控件动态值选项 @change="setCurrentCustomQuery()"-->
        <ht-load-data
          url="/form/customQuery/v1/list"
          requestMethod="post"
          context="form"
          @after-load-data="afterCustomQueryLoadData"
        ></ht-load-data>
        <ht-select
          clearable
          filterable
          @change="setCurrentCustomQuery()"
          v-model="field.options.customQuery.alias"
          :options="customQuerys"
          :props="{ key: 'alias', value: 'name' }"
        />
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
          <template v-if="field.ctrlType == 'eip-cascader'">
            <ht-form-item
              :label="bind.comment"
              label-width="80px"
              class="customQuery-inputs"
              v-for="(bind, index) in field.options.bind"
              :key="index"
            >
              <ht-select
                clearable
                filterable
                v-model="bind.fieldPath"
                :options="field.options.customQuery.resultfield"
                :props="{ key: 'comment', value: 'comment' }"
              ></ht-select>
            </ht-form-item>
          </template>
          <template v-else>
            <ht-form-item
              :label="bind.comment"
              label-width="80px"
              class="customQuery-inputs"
              v-for="(bind, index) in field.options.bind"
              :key="index"
            >
              <ht-select
                clearable
                filterable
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
                      :value="'data.' + item.path + '.' + item.name"
                    ></el-option>
                  </el-option-group>
                </template>
              </ht-select>
            </ht-form-item>
          </template>
        </ht-form-item>
        <ht-form-item label label-width>
          <template slot="label">
            <el-tooltip content="返回值作为选项时的绑定">
              <i class="property-tip icon-question" />
            </el-tooltip>
            <span>选项绑定</span>
          </template>
          <div v-if="field.ctrlType == 'autocomplete'">
            <ht-form-item
              label="输入建议候选"
              label-width="90px"
              class="customQuery-inputs"
            >
              <ht-select
                clearable
                filterable
                style="width:200px;"
                v-model="field.options.customQuery.labelBind"
                :options="field.options.customQuery.resultfield"
                :props="{ key: 'comment', value: 'comment' }"
              />
            </ht-form-item>
          </div>
          <div v-else>
            <ht-form-item
              label="值"
              label-width="30px"
              class="customQuery-inputs"
            >
              <ht-select
                clearable
                filterable
                style="width:110px;"
                v-model="field.options.customQuery.valueBind"
                :options="field.options.customQuery.resultfield"
                :props="{ key: 'comment', value: 'comment' }"
              />
            </ht-form-item>
            <ht-form-item
              label="标签"
              label-width="40px"
              class="customQuery-inputs"
            >
              <ht-select
                clearable
                filterable
                style="width:120px;"
                v-model="field.options.customQuery.labelBind"
                :options="field.options.customQuery.resultfield"
                :props="{ key: 'comment', value: 'comment' }"
              />
            </ht-form-item>
          </div>
        </ht-form-item>
        <ht-form-item
          label="字典标签"
          label-width="100px"
          class="customQuery-inputs"
        >
          <ht-select
            v-model="field.options.labelKey"
            :options="allBoData"
            :props="{ key: 'name', value: 'desc' }"
            filterable
          >
            <template slot-scope="{ options }">
              <el-option key="00" label="请选择" :value="''" />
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
      <el-button
        v-if="
          field.options.choiceType == 'static' &&
            field.ctrlType != 'autocomplete' &&
            field.parentNodeType != 'sub'
        "
        class="el-icon-edit"
        size="mini"
        @click="openLinkage"
        >联动设置
      </el-button>
      <el-dialog
        title="字段联动设置"
        :visible.sync="dialogLinkageVisible"
        append-to-body
        class="urgent-text"
        :close-on-click-modal="false"
        width="1000px"
      >
        <!-- width="500px" -->
        <el-button icon="el-icon-plus" size="mini" @click="addRows()" plain
          >添加</el-button
        >
        <table class="form-table" cellspacing="0" cellpadding="0" border="0">
          <tbody>
            <tr class="linkageTable-tr">
              <td width="190px">所选值</td>
              <td width="190px">变换字段</td>
              <td width="140px">变换类型</td>
              <td width="420px">字段验证</td>
              <td width="60px">操作</td>
            </tr>

            <tr v-for="(column, index) in linkage" :key="index">
              <td width="190px">
                <ht-select
                  filterable
                  v-model="column.value"
                  :options="field.options.options"
                />
              </td>
              <td colspan="3">
                <table class cellspacing="0" cellpadding="0" border="0">
                  <tr v-for="(effects, index1) in column.effect" :key="index1">
                    <td width="185px">
                      <ht-select
                        filterable
                        v-model="effects.target"
                        :options="allBoData.filter(tab => tab.type == 'main')"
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
                              :value="
                                item.path +
                                  '.' +
                                  item.name +
                                  '|' +
                                  group.name +
                                  '.' +
                                  item.name
                              "
                            ></el-option>
                          </el-option-group>
                        </template>
                      </ht-select>
                    </td>
                    <td width="160px">
                      <ht-select
                        filterable
                        v-model="effects.type"
                        :options="items"
                        style="margin-left:20px;"
                      />
                    </td>
                    <td width="450px">
                      <div style="margin-left: 20px;" class="basics-property">
                        <ValidataProperty
                          :data="effects.validateObj"
                          :boData.sync="mainBoFields"
                        />
                      </div>
                    </td>
                    <td width="50px" style="text-align: center;">
                      <el-button
                        class="btn-padding"
                        icon="el-icon-plus"
                        @click="addEffectObj(column.effect, effectObj)"
                      ></el-button>
                      <el-button
                        class="btn-padding"
                        v-if="column.effect.length > 1"
                        style="margin-left:0px;"
                        icon="el-icon-delete"
                        @click="column.effect.remove(effects)"
                      ></el-button>
                    </td>
                  </tr>
                </table>
              </td>
              <td>
                <el-button
                  icon="el-icon-delete"
                  @click="linkage.remove(column)"
                ></el-button>
              </td>
            </tr>
          </tbody>
        </table>

        <div slot="footer" class="dialog-footer">
          <el-button type="primary" @click="linkageOk">确 定</el-button>
          <el-button
            @click="
              dialogLinkageVisible = false;
              linkage.length = 0;
            "
            >取 消</el-button
          >
        </div>
      </el-dialog>
    </template>

    <!-- 是否分页显示 目前只有相关流程用到  isPaging-->
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'isPaging')">
      <ht-form-item label-width="100px">
        <el-checkbox v-model="field.options.isPaging">是否分页</el-checkbox>
        <span style="margin-left:96px"></span>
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
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'selector')">
      <ht-form-item
        label="选择器设置"
        label-width="100px"
        class="customQuery-inputs"
      >
        <ht-select
          filterable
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
          >单选(行政区划选择器：是否包含国家)
        </el-checkbox>
        <el-checkbox
          v-if="
            ['eip-djs-selector', 'eip-user-selector'].includes(
              field.options.selector.type.alias
            )
          "
          v-model="field.options.selector.selectCurrent"
          >当前用户(点将师选择器：是否固定专业)
        </el-checkbox>
        <ht-form-item
          v-if="'eip-user-selector' == field.options.selector.type.alias"
          label="岗位id"
          label-width
        >
          <ht-input
            v-model="field.options.selector.departmentId"
            placeholder="请输入字段名"
          ></ht-input>
        </ht-form-item>
        <el-checkbox
          v-if="'eip-org-selector' == field.options.selector.type.alias"
          v-model="field.options.selector.selectCurrent"
          >当前组织
        </el-checkbox>
        <ht-form-item
          v-if="'eip-org-selector' == field.options.selector.type.alias"
          label="回显字段"
          label-width
        >
          <ht-input
            v-model="field.options.selector.backAttr"
            placeholder="请输入回显字段,不填默认为name"
          ></ht-input>
        </ht-form-item>
        <el-checkbox
          v-if="'eip-post-selector' == field.options.selector.type.alias"
          v-model="field.options.selector.selectCurrent"
          >当前岗位
        </el-checkbox>
        <el-checkbox
          v-if="
            ['eip-djs-selector', 'eip-shop-selector'].includes(
              field.options.selector.type.alias
            )
          "
          v-model="field.options.selector.isInvented"
          >是否虚拟门店(点将师选择器：是否添加缓存)
        </el-checkbox>
        <!-- 全范围选择器 配置项 -->
        <el-checkbox-group
          v-if="'eip-userAll-selector' == field.options.selector.type.alias"
          v-model="field.options.selector.tabsConfig"
        >
          <el-checkbox label="oppein_person">集团</el-checkbox>
          <el-checkbox label="agent_position">岗位</el-checkbox>
          <el-checkbox label="agent_skill">专业技能</el-checkbox>
          <el-checkbox label="agent_classify">事业部</el-checkbox>
          <el-checkbox label="agent_market">商场</el-checkbox>
          <el-checkbox label="all_select">全范围</el-checkbox>
        </el-checkbox-group>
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
        <ht-form-item
          v-if="'eip-imgView-selector' == field.options.selector.type.alias"
          label="按钮名称"
          label-width
        >
          <ht-input
            v-model="field.options.selector.labelName"
            placeholder="请输入按钮名称"
          ></ht-input>
        </ht-form-item>
        <ht-form-item
          v-if="'eip-imgView-selector' == field.options.selector.type.alias"
          label="图片地址"
          label-width
        >
          <ht-input
            v-model="field.options.selector.departmentId"
            placeholder="请输入图片url"
          ></ht-input>
        </ht-form-item>

        <!-- 备案实例选择 参数绑定 -->
        <ht-form-item
          label
          label-width
          v-if="
            [
              'eip-djs-selector',
              'eip-record-instance-selector',
              'eip-shop-selector'
            ].includes(field.options.selector.type.alias)
          "
          class="basics-property"
        >
          <template slot="label">
            <el-tooltip content="查询需要的参数传入">
              <i class="property-tip icon-question" />
            </el-tooltip>
            <span>参数绑定</span>
          </template>
          <template>
            <ht-form-item
              :label="bind.value"
              label-width="90px"
              class="customQuery-inputs"
              v-for="(bind, index) in field.options.bind.filter(_ => {
                return !!_.field;
              })"
              :key="index"
            >
              <ht-select
                clearable
                filterable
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
                      :value="'data.' + item.path + '.' + item.name"
                    ></el-option>
                  </el-option-group>
                </template>
              </ht-select>
            </ht-form-item>
          </template>
        </ht-form-item>
      </div>
      <div
        v-if="field.options.bind && field.options.bind.length > 0"
        class="basics-property"
      >
        <H3 style="margin-bottom: 0px;">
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
            filterable
          >
            <template slot-scope="{ options }">
              <el-option key="00" label="请选择" :value="''" />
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
      v-if="isBasicsProperty(field.options.basicsProperty, 'custDialog')"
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
      <ht-form-item label-width="190px">
        <template slot="label">
          <el-tooltip content="是否页面初始化时就默认选中第一条">
            <i class="property-tip icon-question" />
            <el-checkbox v-model="field.options.customDialogjson.checked"
              >是否默认选中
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
          filterable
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

      <div class="custDialog-div">
        <span>按钮图标</span>
        <div
          style="float: right;
  margin-right: 15px;"
        >
          <IconDialog @selected="icons" />
        </div>
      </div>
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
            <td>默认值</td>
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
                clearable
                :props="{ key: 'name', value: 'desc' }"
                filterable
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

      <!-- 获取对话框选项列表-->
      <ht-load-data
        url="/form/customDialog/v1/getAll"
        requestMethod="post"
        context="form"
        @after-load-data="afterCustomDialogLoadData"
      ></ht-load-data>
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
              <!-- <td width="80px">解除绑定</td> -->
            </tr>

            <tr
              class="linkageTable-tr"
              v-for="(field, index) in this.field.options.customDialogjson
                .resultField"
              :key="index"
            >
              <td>{{ field.comment }}</td>
              <td>
                <ht-select
                  v-model="custDialogprop[field.comment]"
                  :options="allBoData"
                  :props="{ key: 'name', value: 'desc' }"
                  clearable
                  @change="updateCustDialogprop()"
                  filterable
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
              <!-- <td>
						  <el-button icon="el-icon-delete" @click="unbind(field.comment)"></el-button>
						</td>-->
            </tr>
          </tbody>
        </table>
        <div slot="footer" class="dialog-footer">
          <el-button type="primary" @click="custDialogOk">确 定</el-button>
          <el-button @click="dialogcustDialogVisible = false">取 消</el-button>
        </div>
      </el-dialog>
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
        style="margin-right: 15px;"
      >
        <ht-select
          clearable
          filterable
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
            filterable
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
            filterable
            :validate="{ required: true }"
            clearable
            style="width:103px;"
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
            filterable
            :validate="{ required: true }"
            clearable
            style="width:110px;"
            v-model="field.options.customQuery.labelBind"
            :options="field.options.customQuery.resultfield"
            :props="{ key: 'comment', value: 'comment' }"
          />
        </ht-form-item>
      </ht-form-item>

      <!-- 获取关联数据选项列表-->
      <ht-load-data
        url="/form/customQuery/v1/list"
        requestMethod="post"
        context="form"
        @after-load-data="afterCustomQueryLoadData"
      ></ht-load-data>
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
                  filterable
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
      <H3 style="margin-bottom: 0px;">文件上传</H3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <template slot="label">
          <el-checkbox v-model="field.options.file.multiple"
            >是否多选</el-checkbox
          >
        </template>
        <ht-form-item
          v-if="field.options.file.multiple"
          class="custDialog-item"
          label="最多上传个数"
          label-width="100px"
        >
          <el-input-number
            style="width:200px"
            v-model="field.options.file.limit"
            value="5"
            placeholder="最多上传个数"
            controls-position="right"
            :min="1"
          ></el-input-number>
        </ht-form-item>
        <ht-form-item
          class="custDialog-item"
          label="文件大小限制"
          label-width="100px"
        >
          <el-input-number
            style="width:200px"
            value="20"
            v-model="field.options.file.size"
            placeholder="文件大小限制(M)"
            controls-position="right"
            :min="0"
          >
          </el-input-number>
        </ht-form-item>
      </ht-form-item>
      <h3 style="margin-bottom: 0px;">附件模板下载地址</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <ht-input
          v-model="field.options.templateUrl"
          placeholder="/excel/培训签到模板.xlsx"
        ></ht-input>
      </ht-form-item>
      <H3 style="margin-bottom: 0px;">支持的类型</H3>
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
      <H3 style="margin-bottom: 0px;">附件扩展属性配置</H3>
      <ht-form-item
        label-width="50px"
        class="custDialog-item"
        :label="conf.name"
        v-for="(conf, index) in field.options.propConf"
        :key="index"
      >
        <ht-input v-model="conf.desc"></ht-input>
        <el-checkbox v-model="conf.requried" style="margin-left: 3px;"
          >必填</el-checkbox
        >
      </ht-form-item>
    </template>

    <!-- 手机端文件上传 mobilefileupload -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'mobilefileupload')"
    >
      <H3 style="margin-bottom: 0px;">手机端文件上传</H3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <template slot="label">
          <el-checkbox v-model="field.options.file.multiple"
            >是否多选</el-checkbox
          >
        </template>
      </ht-form-item>
      <h3 style="margin-bottom: 0px;">文件目录</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <ht-input
          v-model="field.options.file.businessType"
          placeholder="请输入文件上传目录名"
        ></ht-input>
      </ht-form-item>
      <h3 style="margin-bottom: 0px;">文件副目录</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <ht-input
          v-model="field.options.file.fuFileCatelog"
          placeholder="请输入文件上传副目录名"
        ></ht-input>
      </ht-form-item>
      <h3 style="margin-bottom: 0px;">最多上传个数</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <el-input-number
          style="width:200px"
          v-model="field.options.file.limit"
          value="20"
          placeholder="最多上传个数"
          controls-position="right"
          :min="1"
          :max="200"
        ></el-input-number>
      </ht-form-item>
      <h3 style="margin-bottom: 0px;">文件大小（手机端参数）</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <el-input-number
          style="width:200px"
          v-model="field.options.file.fileMaxSize"
          value="100"
          placeholder="文件大小"
          controls-position="right"
          :min="1"
          :max="300"
        ></el-input-number>
      </ht-form-item>
      <h3 style="margin-bottom: 0px;">文件大小（pc参数）</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <el-input-number
          style="width:200px"
          v-model="field.options.file.size"
          value="100"
          placeholder="文件大小"
          controls-position="right"
          :min="1"
          :max="300"
        ></el-input-number>
      </ht-form-item>
      <h3 style="margin-bottom: 0px;">附件模板下载地址</h3>
      <ht-form-item label-width="50px" class="custDialog-item">
        <ht-input
          v-model="field.options.templateUrl"
          placeholder="/excel/培训签到模板.xlsx"
        ></ht-input>
      </ht-form-item>
      <H3 style="margin-bottom: 0px;">附件弹窗类型</H3>
      <el-checkbox-group
        v-model="field.options.file.fileUploadType"
        class="file-checkbox"
      >
        <el-checkbox
          v-for="accept in upLoadTypeList"
          :label="accept.code"
          :key="accept.code"
          >{{ accept.name }}</el-checkbox
        >
      </el-checkbox-group>
      <H3 style="margin-bottom: 0px;">支持的类型</H3>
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
      <H3 style="margin-bottom: 0px;">附件扩展属性配置</H3>
      <ht-form-item
        label-width="50px"
        class="custDialog-item"
        :label="conf.name"
        v-for="(conf, index) in field.options.propConf"
        :key="index"
      >
        <ht-input v-model="conf.desc"></ht-input>
        <el-checkbox v-model="conf.requried" style="margin-left: 3px;"
          >必填</el-checkbox
        >
      </ht-form-item>
    </template>

    <!--属性文本内容 textValue -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'textValue')"
    >
      <H3 style="margin-bottom: 0px;">文本内容</H3>
      <ht-form-item label="隐藏规则" label-width>
        <el-input
          v-model="field.options.showFlags"
          placeholder="v-if规则写法"
          style="float: left;"
        />
      </ht-form-item>
      <FormVarSelector
        type="1"
        :boData="allBoData"
        :type="field.ctrlType"
        @node-click="textClick"
      />
      <vue-ueditor-wrap
        v-model="field.options.textValue"
        :config="config"
      ></vue-ueditor-wrap>
      <!--<el-dialog
			  title="属性文本内容"
			  :visible.sync="dialogTextVisible"
			  append-to-body
			  class="urgent-text"
			  :close-on-click-modal="false"
			>
			  <vue-ueditor-wrap v-model="textValue"></vue-ueditor-wrap>
			  <div slot="footer" class="dialog-footer">
				<el-button @click="dialogTextVisible = false;textValue=''">取 消</el-button>
				<el-button
				  type="primary"
				  @click="dialogTextVisible = false;field.options.textValue=textValue"
				>确 定</el-button>
			  </div>
			</el-dialog>-->
    </template>

    <!-- 日期基本属性 -->
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'date')">
      <ht-form-item label="日期绑定值设置" label-width>
        <ht-checkbox
          v-model="field.options.showCurrentDate"
          :options="[{ key: 'true', value: '当前时间' }]"
        />
        <div v-if="field.options.showCurrentDate">
          与当前日期相差的天数:
          <ht-input
            size="mini"
            :min="0"
            type="number"
            v-model.number="field.options.day"
          />
        </div>
      </ht-form-item>

      <ht-form-item label="显示点将师日程" label-width>
        <div>
          点将师ID：
          <ht-select
            clearable
            filterable
            v-model="field.options.showDjsSchedule"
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
                  :value="'data.' + item.path + '.' + item.name"
                ></el-option>
              </el-option-group>
            </template>
          </ht-select>
        </div>
      </ht-form-item>

      <ht-form-item label="指定日期输入框的格式(inputFormat)" label-width>
        <ht-select
          :options="[
            { key: 'yyyy-MM-dd', value: 'yyyy-MM-dd' },
            { key: 'yyyy/MM/dd', value: 'yyyy/MM/dd' },
            { key: 'yyyy 年 MM 月 dd 日', value: 'yyyy 年 MM 月 dd 日' },
            { key: 'yyyy-M-d H:m:s', value: 'yyyy-M-d H:m:s' },
            { key: 'yyyy-MM-dd HH:mm:ss', value: 'yyyy-MM-dd HH:mm:ss' },
            { key: 'HH:mm:ss', value: 'HH:mm:ss' },
            { key: 'yyyy-MM-dd HH:mm', value: 'yyyy-MM-dd HH:mm' }
          ]"
          v-model="field.options.inputFormat"
          placeholder="请选择日期格式"
        />
      </ht-form-item>
      <ht-form-item
        label="默认时分秒设置"
        label-width
        v-if="field.options.inputFormat == 'yyyy-MM-dd HH:mm:ss'"
      >
        <template slot="label">
          <el-tooltip content="可以输入'00:00:00 - 23:59:59这个时间段的时间">
            <i class="property-tip icon-question" />
          </el-tooltip>
          <span>默认时分秒设置</span>
        </template>
        <el-input
          v-model="field.options.defaultTime"
          placeholder="默认时分秒设置"
        >
        </el-input>
      </ht-form-item>
      <ht-form-item label="指定日期输入框的格式(format)" label-width>
        <ht-select
          :options="[
            { key: 'yyyy-MM-dd', value: 'yyyy-MM-dd' },
            { key: 'yyyy/MM/dd', value: 'yyyy/MM/dd' },
            { key: 'yyyy 年 MM 月 dd 日', value: 'yyyy 年 MM 月 dd 日' },
            { key: 'yyyy-M-d H:m:s', value: 'yyyy-M-d H:m:s' },
            { key: 'yyyy-MM-dd HH:mm:ss', value: 'yyyy-MM-dd HH:mm:ss' },
            { key: 'HH:mm:ss', value: 'HH:mm:ss' },
            { key: 'yyyy-MM-dd HH:mm', value: 'yyyy-MM-dd HH:mm' }
          ]"
          v-model="field.options.format"
          placeholder="请选择日期格式"
        />
      </ht-form-item>
    </template>

    <template v-if="isBasicsProperty(field.options.basicsProperty, 'time')">
      <ht-form-item label="时间设置" label-width>
        <el-radio-group v-model="field.options.type">
          <el-radio-button label="select" title="时间不包含年月日"
            >固定时间点</el-radio-button
          >
          <el-radio-button label="picker" title="时间包含当前年月日"
            >任意时间点</el-radio-button
          >
          <el-radio-button label="year" title="时间只展示年份"
            >年份选择</el-radio-button
          >
        </el-radio-group>
      </ht-form-item>
    </template>
    <!-- 统计函数 -->
    <template
      v-if="
        isBasicsProperty(field.options.basicsProperty, 'input') ||
          isBasicsProperty(field.options.basicsProperty, 'number') ||
          isBasicsProperty(field.options.basicsProperty, 'currency')
      "
    >
      <ht-form-item label="统计函数" label-width>
        <ht-input
          v-model="field.options.mathExp"
          readonly="readonly"
          style="width: 240px"
        >
          <template v-slot:append>
            <el-button
              class="el-icon-setting"
              @click="dialogCountVisible = true"
              >设置</el-button
            >
          </template>
        </ht-input>
        <el-popconfirm
          title="确定清空吗？"
          @onConfirm="clearFunction"
          trigger="hover"
          v-if="field.options.mathExp"
          style="margin-left: 10px"
        >
          <el-button type="danger" slot="reference" class="el-icon-circle-close"
            >清空</el-button
          >
        </el-popconfirm>
      </ht-form-item>
    </template>

    <template v-if="isBasicsProperty(field.options.basicsProperty, 'currency')">
      <h4>数字设置</h4>
      <ht-form-item label="最小值" label-width="100px">
        <ht-input
          v-model="field.options.min"
          placeholder="最小值"
          controls-position="right"
          type="number"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="最大值" label-width="100px">
        <ht-input
          v-model="field.options.max"
          placeholder="最大值"
          controls-position="right"
          type="number"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="步长" label-width="100px">
        <ht-input
          v-model="field.options.step"
          placeholder="步长"
          controls-position="right"
          type="number"
        ></ht-input>
      </ht-form-item>

      <ht-form-item label="小数位" label-width="100px">
        <ht-input
          v-model="field.options.decimalDigits"
          placeholder="小数位"
          controls-position="right"
          :min="0"
          :max="field.options.maxDecimalDigits"
          type="number"
        ></ht-input>
      </ht-form-item>

      <ht-form-item label="格式化显示设置" label-width="100px">
        <el-checkbox-button v-model="field.options.filterthousandBit"
          >千分位</el-checkbox-button
        >
        <el-checkbox-button v-model="field.options.filtercurrency"
          >货币(大写)</el-checkbox-button
        >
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
          style="width:150px;float: left;"
        />
        <ht-input
          v-model="field.options.size.height"
          type="number"
          :min="0"
          placeholder="高度：默认图片高度"
          style="width:150px"
        />
      </ht-form-item>
    </template>

    <!-- iframe -->
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'iframe')">
      <ht-form-item label-width label="Iframe标签链接地址">
        <ht-input
          type="textarea"
          :rows="8"
          v-model="data.options.iframeSrc"
        ></ht-input>
      </ht-form-item>

      <ht-form-item label="iframe宽高" label-width>
        <!-- config.labelWidth  -->
        <el-input
          v-model="data.options.iframeSrcHeight"
          placeholder="高度：500px"
          style="width:150px"
        />
        <el-input
          v-model="data.options.iframeSrcWidth"
          placeholder="宽度：100%"
          style="width:150px;float: left;"
        />
      </ht-form-item>
      <ht-form-item label="iframe样式" label-width>
        <ht-radio
          v-model="data.options.frameborder"
          :options="[
            { key: '0', value: '无边框' },
            { key: '1', value: '有边框' }
          ]"
        ></ht-radio>
        <span v-if="data.options.frameborder">
          颜色：
          <el-color-picker
            v-model="data.options.lableColor"
            size="mini"
          ></el-color-picker>
        </span>
      </ht-form-item>
    </template>

    <el-dialog
      title="统计函数"
      :visible.sync="dialogCountVisible"
      destroy-on-close
      append-to-body
      :close-on-click-modal="false"
    >
      <math-dialog
        :bo-def-data="boDefData"
        :visible.sync="dialogCountVisible"
        :math-exp.sync="field.options.mathExp"
      />
    </el-dialog>

    <!-- 设置自定义脚本  script-->
    <template v-if="isBasicsProperty(field.options.basicsProperty, 'script')">
      <H3 style="margin-bottom: 0px;">设置控件执行的方法</H3>
      <el-button
        class="btn-padding"
        icon="el-icon-plus"
        @click="autoRunJSScript"
        >设置自定义脚本</el-button
      >
    </template>

    <!-- 按钮基础属性  onetextBtn-->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'onetextBtn')"
    >
      <H3 style="margin-bottom: 0px;">按钮事件绑定设置</H3>
      <ht-form-item label-width="190px" class="custDialog-item">
        <template slot="label">
          <el-tooltip
            content="目前只添加系统中需使用到的事件，如果不满足需求，需自行扩展事件。"
          >
            <i class="property-tip icon-question" />
            <el-checkbox v-model="field.options.isBindBtn"
              >绑定按钮调用JS方法</el-checkbox
            >
          </el-tooltip>
        </template>
        <el-button
          v-if="field.options.isBindBtn"
          class="btn-padding"
          icon="el-icon-plus"
          @click="autoRunJSScript(true)"
          >设置自定义脚本
        </el-button>
      </ht-form-item>
      <ht-form-item label-width="190px">
        <template slot="label">
          <el-tooltip
            content="是否显示输入框,如果显示需要绑定属性,js方法返回的值将填写到输入框中"
          >
            <i class="property-tip icon-question" />
            <el-checkbox
              v-model="field.options.bindEventjson.isShowInput"
              @change="clickNoBindModel"
              >是否显示输入框
            </el-checkbox>
          </el-tooltip>
        </template>
      </ht-form-item>
      <ht-form-item
        label="按钮名称"
        label-width="100px"
        class="customQuery-inputs custDialog-item"
      >
        <ht-input v-model="field.options.bindEventjson.name"></ht-input>
      </ht-form-item>

      <div class="custDialog-div">
        <span>按钮图标</span>
        <div
          style="float: right;
  margin-right: 15px;"
        >
          <IconDialog @selected="icons" />
        </div>

        <!-- <el-button
				  class="custDialog-btn"
				  icon="icon-magnify"
				  size="mini"
				  @click="custDialogClick"
				>选择</el-button>-->
      </div>
    </template>

    <!-- 里程碑配置基本属性  script-->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'stepControl')"
    >
      <H3 style="margin-bottom: 0px;">显示位置</H3>
      <ht-form-item
        label="选项配置"
        label-width="210px"
        style="margin-bottom:0px;"
      >
        <el-radio-group
          v-model="field.options.stepPosition"
          size="mini"
          class="btn-radio"
        >
          <el-radio-button label="top">平铺</el-radio-button>
          <!-- <el-radio-button label="buttom">下</el-radio-button> -->
          <el-radio-button label="left">竖直</el-radio-button>
          <!-- <el-radio-button label="right">右</el-radio-button> -->
        </el-radio-group>
      </ht-form-item>
      <table
        class="form-table choiceType-table"
        cellspacing="0"
        cellpadding="0"
        border="0"
      >
        <tbody>
          <tr class="linkageTable-tr">
            <td style="width: 100px;">名称</td>
            <td>描述</td>
            <td style="width: 55px;">操作</td>
          </tr>
          <tr v-for="(item, index) in field.options.steps" :key="index">
            <td>
              <el-input
                size="mini"
                placeholder="名称"
                v-model="item.title"
              ></el-input>
            </td>
            <td>
              <el-input
                size="mini"
                placeholder="名称"
                v-model="item.description"
              ></el-input>
            </td>
            <td style="text-align: center;">
              <el-button
                class="btn-padding"
                icon="el-icon-plus"
                @click="
                  field.options.steps.push({ title: '', description: '' })
                "
              ></el-button>
              <el-button
                class="btn-padding"
                v-if="field.options.steps.length > 1"
                style="margin-left:0px;"
                icon="el-icon-delete"
                @click="field.options.steps.remove(item)"
              ></el-button>
            </td>
          </tr>
        </tbody>
      </table>
    </template>

    <!--数据字典基本配置 dic -->
    <template
      v-if="isBasicsProperty(field.options.basicsProperty, 'dicConfig')"
    >
      <H3 style="margin-bottom: 0px;">数据字典</H3>
      <div class="customQuery-inputs">
        <el-select
          @visible-change="dicClick"
          clearable
          v-model="field.options.dic"
          placeholder="请选择数据字典"
          style="width: 100%"
          ref="dicSelect"
        >
          <el-option
            :value="field.options.dic"
            :label="field.options.dicName"
            style="width: 100%;height:100%;overflow: auto;background-color:#fff"
          >
            <el-tree
              :data="dicData"
              :props="dicDefaultProps"
              @node-click="dicNodeClick"
            ></el-tree>
          </el-option>
        </el-select>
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

    <!--单行文本 -->
    <template v-if="isBasicsProperty(field.ctrlType, 'input')">
      <ht-form-item label-width="190px" class="custDialog-item">
        <template slot="label">
          <el-tooltip
            content="目前只添加系统中需使用到的事件，如果不满足需求，需自行扩展事件。"
          >
            <i class="property-tip icon-question" />
            <el-checkbox v-model="field.options.isBindBtn"
              >点击事件调用JS方法</el-checkbox
            >
          </el-tooltip>
        </template>
        <el-button
          v-if="field.options.isBindBtn"
          class="btn-padding"
          icon="el-icon-plus"
          @click="autoRunJSScript(true)"
          >设置自定义脚本
        </el-button>
      </ht-form-item>
    </template>
    <!-- 通用的不放在 template中-->
    <el-dialog
      title="自定义运行脚本设置"
      :visible.sync="dialogScriptVisible"
      append-to-body
      class="urgent-text"
      :close-on-click-modal="false"
    >
      <div>
        <p>
          <span>
            <strong>备注：</strong>
          </span>
        </p>
        <p>只需要填写function内的业务逻辑 内置参数有</p>
        <code>
          function(req,data,i18n,Message,Loading,formVm,_this){
          <br />// 业务逻辑代码 <br />// req 异步请求封装
          可以查看带中的request.js <br />// i18n 国际化对象
          i18n.t('login.login'); // data 在线表单数据对象 <br />// Message,
          Loading 分别ElementUI 的message 和 loading组件 <br />// formVm
          form的vue实例对象 使用如下 <br />// formVm.data 表单数据 <br />//
          formVm.$t('login.login') 国际化 <br />// _this 当前控件的vue对象
          _this.inputValue 控件绑定的model值 <br />} // 如果是设置树控件的脚本
          多三个参数 nodeData节点数据 ,node节点对象,treeComponent 树组件对象
        </code>
        <p>如果设置了输入框 返回值将直接绑带到输入框中</p>
      </div>
      <ht-form-item label="自定义JS脚本" label-width>
        <ht-select
          filterable
          clearable
          placeholder="选择表单变量"
          v-model="diyScript"
          :options="allBoData"
          :props="{ key: 'name', value: 'desc' }"
          @change="diyScriptChange"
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
                :value="
                  'data.' +
                    item.path +
                    (group.nodeType == 'sub' ? '[0]' : '') +
                    '.' +
                    item.name
                "
              ></el-option>
            </el-option-group>
          </template>
        </ht-select>
      </ht-form-item>
      <div style="width: 100%;height:100%;">
        <textarea
          v-model="scriptText"
          type="textarea"
          rows="15"
          autocomplete="off"
          ref="scriptText"
          style="width: 99%;height:100%;"
        ></textarea>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="scriptOk">确 定</el-button>
        <el-button
          @click="
            dialogScriptVisible = false;
            scriptText = '';
          "
          >取 消</el-button
        >
      </div>
    </el-dialog>
  </el-form>
</template>

<script>
import ValidataProperty from "@/components/form/ValidataProperty.vue";
import FormVarSelector from "@/components/form/FormVarSelector.vue";
import ImgFileUpload from "@/components/common/ImgFileUpload.vue";
import IconDialog from "@/components/dialog/IconDialog.vue";
import { isArray } from "util";
import { Base64 } from "js-base64";
import form from "@/api/form.js";
import HtFormItem from "hotent-ui/src/components/common/HtFormItem";
import MathDialog from "@/components/form/customView/MathDialog.vue";

export default {
  name: "basics-property",
  props: ["data", "mainBoFields", "boDefData", "allBoData"],
  components: {
    HtFormItem,
    ValidataProperty,
    IconDialog,
    FormVarSelector,
    ImgFileUpload,
    MathDialog
  },
  data() {
    return {
      dialogImageUrl: "",
      dialogVisible: false,
      effectObj: {
        validateObj: {
          fieldPath: this.data.fieldPath,
          options: {
            validateList: [],
            validate: "",
            validateType:
              "confirmed|email|regex|min|max|min_value|max_value|isAfter|isBefore|isStart|isEnd|numeric|between|is|digits|mobile|required|alpha_spaces|alpha_dash|alpha_num|alpha|method"
          }
        }
      },
      field: this.data,
      customQuerys: [],
      customQueryUrl: "",
      fields: [],
      dialogLinkageVisible: false, //联动设置对话框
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
        {
          name: "用户选择器",
          alias: "eip-user-selector",
          fields: [
            { key: "id", value: "用户ID" },
            { key: "account", value: "用户账号" },
            { key: "fullname", value: "用户姓名" },
            { key: "mobile", value: "用户手机" },
            { key: "email", value: "用户邮箱" },
            { key: "departmentId", value: "用户部门ID" },
            { key: "departmentName", value: "用户部门名称" }
          ]
        },
        {
          name: "组织选择器",
          alias: "eip-org-selector",
          fields: [
            { key: "id", value: "组织ID" },
            { key: "code", value: "组织代码" },
            { key: "name", value: "组织名称" },
            { key: "parentIds", value: "组织层级编码" }
          ]
        },
        {
          name: "角色选择器",
          alias: "eip-role-selector",
          fields: [
            { key: "id", value: "角色ID" },
            { key: "code", value: "角色代码" },
            { key: "name", value: "角色名称" }
          ]
        },
        {
          name: "职务选择器",
          alias: "eip-job-selector",
          fields: [
            { key: "id", value: "职务ID" },
            { key: "code", value: "职务代码" },
            { key: "name", value: "职务名称" }
          ]
        },
        {
          name: "岗位选择器",
          alias: "eip-post-selector",
          fields: [
            { key: "id", value: "岗位ID" },
            { key: "code", value: "岗位代码" },
            { key: "name", value: "岗位名称" }
          ]
        },
        {
          name: "维度选择器",
          alias: "eip-demension-selector",
          fields: [
            { key: "id", value: "维度ID" },
            { key: "code", value: "维度代码" },
            { key: "name", value: "维度名称" }
          ]
        },
        {
          name: "点将师选择器",
          alias: "eip-djs-selector",
          fields: [
            { key: "id", value: "点将师ID" },
            {
              key: "service_project_id",
              field: "service_project_id",
              value: "服务项目id" // TODO 没有写返回值逻辑，这里仅作入参适用
            },
            {
              key: "orgId",
              field: "ORG_ID_",
              value: "组织编码" // TODO 没有写返回值逻辑，这里仅作入参适用
            },
            {
              key: "whetherCrossRegional",
              field: "whetherCrossRegional",
              value: "是否跨区" // 这里配置了任何值，入参结果仅为true, 不配置值时默认 false
            },
            { key: "fullName", value: "点将师姓名" },
            { key: "jobNumber", value: "点将师工号" },
            { key: "mobile", value: "点将师电话" },
            { key: "deptName", value: "服务部门" },
            { key: "deptId", value: "服务部门编码" },
            { key: "speciality", field: "speciality", value: "专业" },
            { key: "businessLineName", value: "事业部名称" },
            {
              key: "businessLineId",
              field: "BUSINESS_LINE_ID_",
              value: "事业部编码"
            },
            {
              key: "classification",
              field: "classification",
              value: "类型" // 厨柜展示设计类型入参
            },
            { key: "jobLevel", value: "职称key" },
            { key: "jobLevelValue", value: "职称value" }
          ]
        },
        {
          name: "全范围选择器",
          alias: "eip-userAll-selector",
          fields: [
            { key: "id", value: "用户ID" },
            { key: "account", value: "用户账号" },
            { key: "fullname", value: "用户姓名" },
            { key: "mobile", value: "用户手机" },
            { key: "email", value: "用户邮箱" },
            { key: "departmentId", value: "用户部门ID" },
            { key: "departmentName", value: "用户部门名称" }
          ]
        },
        {
          name: "门店选择器",
          alias: "eip-shop-selector",
          fields: [
            {
              key: "businessLineId",
              field: "businessLineId",
              value: "事业部编码"
            },
            {
              key: "orgId",
              field: "orgId",
              value: "组织编码"
            },
            { key: "id", value: "门店ID" },
            { key: "shopNo", value: "UC门店编码" },
            { key: "shopName", value: "门店名称" },
            { key: "shopAddr", value: "门店地址" },
            { key: "shopType", value: "门店店面类型" },
            { key: "shopDecorateType", value: "门店整改类型" },
            { key: "shopDoorsArea", value: "门店实用面积" }
          ]
        },
        {
          name: "稽核门店选择器",
          alias: "eip-shop-rectification",
          fields: [
            { key: "id", value: "门店ID" },
            { key: "shopName", value: "门店名称" },
            { key: "shopAddr", value: "门店地址" },
            { key: "shopType", value: "门店店面类型" },
            { key: "shopDecorateType", value: "门店整改类型" },
            { key: "shopDoorsArea", value: "门店实用面积" }
          ]
        },
        {
          name: "店面样品实例选择器",
          alias: "eip-table-selector",
          fields: []
        },
        {
          name: "流程实例选择器",
          alias: "eip-instance-selector",
          fields: [
            { key: "instSubject", value: "标题" },
            { key: "instId", value: "流程编号" },
            { key: "taskStatus", value: "任务状态" },
            { key: "orgName", value: "申请商场" },
            { key: "orgNo", value: "商场组织编码" },
            { key: "classifyName", value: "所属事业部" },
            { key: "instEndTime", value: "填报完成时间" }
          ]
        },
        {
          name: "备案实例选择器",
          alias: "eip-record-instance-selector",
          fields: [
            { key: "instSubject", value: "标题" },
            { key: "instId", value: "流程编号" },
            { key: "orgNo", field: "orgNo", value: "组织编码" },
            { key: "classifyCode", field: "classifyCode", value: "所属事业部" }
          ]
        },
        {
          name: "展厅子表选择器",
          alias: "eip-showroom-selector",
          fields: []
        },
        {
          name: "意大利展示设计文章选择器",
          alias: "eip-YDLArticle-selector",
          fields: []
        },
        {
          name: "任务状态选择器",
          alias: "eip-taskStatus-selector",
          fields: []
        },
        {
          name: "订单选择器",
          alias: "eip-orderList-selector",
          fields: []
        },
        {
          name: "项目调整记录",
          alias: "eip-projectLog-selector",
          fields: []
        },
        {
          name: "图片查看选择器",
          alias: "eip-imgView-selector",
          fields: []
        },
        {
          name: "行政区划选择器",
          alias: "eip-area-selector",
          fields: [
            { key: "areaCode", value: "行政区划编码" },
            { key: "areaName", value: "行政区划名称" }
          ]
        }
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
        "gif",
        "bmp",
        "pdf",
        "JPG",
        "JPEG",
        "PNG",
        "GIF",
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
      dialogTextVisible: false, //属性文本对话框
      textValue: "", //属性文本值
      dialogCountVisible: false, //数字统计框
      dialogScriptVisible: false, //自定义js脚本对话框
      diyScript: "", //自定义js脚本对话框表单值
      scriptText: "", //自定义js脚本对话框值
      isBnt: false, //是否按钮脚本
      dicData: [],
      dicDefaultProps: {
        children: "children",
        label: "name"
      },
      custDialogpropKey: 1,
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
    clickNoBindModel(value) {
      if (!value) {
        this.field.options.noBindModel = true;
        this.field.noTitle = true;
        this.field.noPlaceholder = true;
        this.field.noTooltip = true;
      } else {
        this.field.options.noBindModel = false;
        this.field.noTitle = false;
        this.field.noPlaceholder = false;
        this.field.noTooltip = false;
      }
    },
    icons(icon) {
      if (this.field.ctrlType == "button") {
        this.field.options.bindEventjson.icon = icon;
      } else {
        this.field.options.customDialogjson.icon = icon;
      }
    },
    scriptOk() {
      this.dialogScriptVisible = false;
      if (!this.scriptText) {
        this.field.options.script = "";
        return;
      }
      if (!this.isBnt) {
        this.field.options.script = Base64.encode(this.scriptText);
      } else {
        this.field.options.script = Base64.encode(this.scriptText);
      }
    },
    async diyScriptChange(myValue) {
      const myField = this.$refs.scriptText;
      var value = myValue;
      if (myField.selectionStart || myField.selectionStart === 0) {
        var startPos = myField.selectionStart;
        var endPos = myField.selectionEnd;
        this.scriptText =
          myField.value.substring(0, startPos) +
          value +
          myField.value.substring(endPos, myField.value.length);
        await this.$nextTick(); // 这句是重点, 圈起来
        myField.focus();
        myField.setSelectionRange(endPos + value.length, endPos + value.length);
      } else {
        this.scriptText += value;
      }
    },
    autoRunJSScript(isBnt) {
      if (isBnt) {
        this.isBnt = true;
      }
      this.dialogScriptVisible = true;
      if (!this.field.options.script) return;
      this.scriptText = Base64.decode(this.field.options.script);
    },
    textClick(node) {
      var value = "";
      if (node.nodeType == "field") {
        value = "{{data." + node.path + "." + node.name + "}}";
      } else if (node.nodeType == "var") {
        value = "{" + node.desc + ":" + node.name + "}";
      }
      this.field.options.textValue = this.field.options.textValue + value;
    },
    handleRemove(file, fileList) {},
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    // 对话框确定事件
    custDialogOk(isDialog) {
      //对话框返回值
      if (this.custDialogprop && this.field.ctrlType == "dialog") {
        var mappingConf = [];
        for (var key in this.custDialogprop) {
          mappingConf.push({
            from: key,
            target: [this.custDialogprop[key]]
          });
        }
        this.field.options.customDialogjson.custDialog.mappingConf = mappingConf;
        //关联数据返回值对象
      } else if (this.custDialogprop && this.field.ctrlType == "relation") {
        this.field.options.gangedBind = this.custDialogprop;
      }
      this.dialogcustDialogVisible = false;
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
              if (['3', '5'].includes(c.defaultType)) {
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
              field: fields[j].field,
              key: fields[j].key,
              value: fields[j].value
            });
          }
        }
      }
      this.field.options.bind = [];
      this.field.options.bind = keyValues;
      console.log(keyValues);
    },
    linkageOk() {
      if (
        this.field.ctrlType == "select" &&
        this.linkage &&
        this.linkage.length
      ) {
        let flag = false;
        this.linkage.forEach(column => {
          column.effect.forEach(effects => {
            if (!effects.type || !effects.target) {
              flag = true;
            }
          });
        });
        if (flag) {
          this.$message({ message: "请将信息填写完整", type: "warning" });
          return;
        }
      }
      this.field.options.linkage = Object.assign([], this.linkage);
      this.dialogLinkageVisible = false;
    },
    addRows() {
      this.linkage.push({
        value: "",
        effect: [
          {
            validateObj: {
              fieldPath: this.field.fieldPath,
              options: {
                validateList: [],
                validate: "",
                validateType:
                  "confirmed|email|regex|min|max|min_value|max_value|isAfter|isBefore|isStart|isEnd|numeric|between|is|digits|mobile|required|alpha_spaces|alpha_dash|alpha_num|alpha|method"
              }
            }
          }
        ]
      });
    },
    openLinkage() {
      if (this.field.options.linkage && this.field.options.linkage.length > 0) {
        Object.assign(this.linkage, this.field.options.linkage);
      }
      this.dialogLinkageVisible = true;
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
      console.log(bind);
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
    dynamicClick() {
      this.customQueryUrl = "/form/customQuery/v1/list";
      this.field.options.customQuery = {
        valueBind: "",
        labelBind: "",
        conditionfield: []
      };
      this.field.options.bind = [];
      this.field.options.options = [];
      if (this.field.options.choiceType == "dynamic") {
        this.field.options.linkage = [];
      }
    },
    //数据字典列表
    afterDicLoadData(data) {
      this.dicData = data.rows;
    },
    dicClick(visible) {
      if (this.dicData && this.dicData.length > 0) return;
      form.getCategory("DIC", data => {
        this.dicData = data.data;
      });
    },
    dicNodeClick(data) {
      this.field.options.dic = data.typeKey;
      this.field.options.dicName = data.name;
      this.$refs.dicSelect.blur();
    },
    afterCustomQueryLoadData(data) {
      this.customQuerys = data.rows;
    },
    afterCustomDialogLoadData(data) {
      this.customDialogs = data;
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
    clearFunction() {
      this.field.options.mathExp = undefined;
    },
    updateCustDialogprop() {
      this.$forceUpdate();
    },
    addEffectObj(effect, effectObj) {
      let cloneObj = JSON.parse(JSON.stringify(effectObj));
      if (cloneObj.validateObj) {
        if (cloneObj.validateObj.options) {
          cloneObj.validateObj.options.validateList = [];
        }
      }
      effect.push(cloneObj);
    }
  },
  watch: {
    data(val) {
      this.field = val;
    },
    field: {
      handler(val) {
        console.log(val);
        this.$emit("update:data", val);
      },
      deep: true
    },
    "field.options.bind": {
      handler(val) {
        console.log(val);
      },
      immediate: true
    }
  }
};
</script>
<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";
@import "@/assets/css/form-editor.scss";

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
