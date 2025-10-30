<template>
  <div
    class="widget-form-item"
    :style="{
      width: element.options.width ? element.options.width : '100%'
    }"
  >
    <div class="widget-mask" @click.capture="handleSelectWidget(index)"></div>
    <div
      class="drag-widget"
      title="拖拽"
      v-if="selectWidget.key == element.key"
    >
      <i class="icon-drag"></i>
    </div>
    <div class="widget-view-action" v-if="selectWidget.key == element.key">
      <i
        class="icon-copy"
        title="复制"
        @click.stop="handleWidgetClone(index)"
      ></i>
      <el-divider direction="vertical"></el-divider>
      <i
        class="icon-trash"
        title="删除"
        @click.stop="handleWidgetDelete(index)"
      ></i>
    </div>
    <ht-form-item
      class="widget-view"
      :class="{ active: selectWidget.key == element.key }"
      v-if="
        element &&
          element.key &&
          element.ctrlType != 'iframe' &&
          !element.noTitle
      "
      :label-width="element.options.labelstyleWidth"
      :label-height="element.options.labelstyleHeight"
    >
      <template v-if="element && element.key" slot="label">
        <label
          :label-width="element.options.labelstyleWidth"
          :class="{
            'label-font-weight': element.options.boldLable
              ? element.options.boldLable
              : false
          }"
          v-if="
            !(element.options.hideLabel ? element.options.hideLabel : false)
          "
          :style="{
            width: element.options.labelstyleWidth,
            height: element.options.labelstyleHeight,
            color: element.options.lableColor
          }"
          >{{ element.desc_zh || element.desc }}</label
        >
      </template>
      <template v-if="element.ctrlType == 'input'">
        <ht-input
          v-model="element.options.defaultValue"
          :validate="element.options.validate"
          style="width: 100%"
          :placeholder="
            element.options.placeholder_zh || element.options.placeholder
          "
          :disabled="element.options.disabled"
        />
      </template>

      <template v-if="element.ctrlType == 'textarea'">
        <ht-input
          type="textarea"
          :rows="element.options.height ? element.options.height : 2"
          v-model="element.options.defaultValue"
          style="width: 100%"
          :disabled="element.options.disabled"
          :placeholder="
            element.options.placeholder_zh || element.options.placeholder
          "
        />
      </template>

      <template v-if="element.ctrlType == 'number'">
        <ht-input
          type="number"
          v-model="element.options.defaultValue"
          :disabled="element.options.disabled"
          :controls-position="element.options.controlsPosition"
          style="width: 100%"
        />
      </template>

      <template v-if="element.ctrlType == 'radio'">
        <el-radio-group
          v-model="element.options.defaultValue"
          style="width: 100%"
          :disabled="element.options.disabled"
        >
          <el-radio
            :style="{
              display: element.options.inline ? 'block' : 'inline-block'
            }"
            :label="item.value"
            v-for="(item, index) in element.options.options"
            :key="item.value + index"
            >{{ element.options.showLabel ? item.label : item.value }}</el-radio
          >
        </el-radio-group>
      </template>

      <template v-if="element.ctrlType == 'checkbox'">
        <el-checkbox-group
          v-model="element.options.defaultValue"
          style="width: 100%"
          :disabled="element.options.disabled"
        >
          <el-checkbox
            :style="{
              display: element.options.inline ? 'block' : 'inline-block'
            }"
            :label="item.value"
            v-for="(item, index) in element.options.options"
            :key="item.value + index"
            >{{
              element.options.showLabel ? item.label : item.value
            }}</el-checkbox
          >
        </el-checkbox-group>
      </template>

      <template v-if="element.ctrlType == 'time'">
        <el-time-picker
          v-model="element.options.defaultValue"
          :is-range="element.options.isRange"
          :placeholder="element.options.placeholder"
          :start-placeholder="element.options.startPlaceholder"
          :end-placeholder="element.options.endPlaceholder"
          :readonly="element.options.readonly"
          :disabled="element.options.disabled"
          :editable="element.options.editable"
          :clearable="element.options.clearable"
          :arrowControl="element.options.arrowControl"
          style="width: 100%"
        ></el-time-picker>
      </template>

      <template v-if="element.ctrlType == 'date'">
        <el-date-picker
          v-model="element.options.defaultValue"
          :type="element.options.type"
          :is-range="element.options.isRange"
          :placeholder="element.options.placeholder"
          :start-placeholder="element.options.startPlaceholder"
          :end-placeholder="element.options.endPlaceholder"
          :readonly="element.options.readonly"
          :disabled="element.options.disabled"
          :editable="element.options.editable"
          :clearable="element.options.clearable"
          style="width: 100%"
        ></el-date-picker>
      </template>

      <template v-if="element.ctrlType == 'rate'">
        <el-rate
          v-model="element.options.defaultValue"
          :max="element.options.max"
          :disabled="element.options.disabled"
          :allow-half="element.options.allowHalf"
        ></el-rate>
      </template>

      <template v-if="element.ctrlType == 'color'">
        <el-color-picker
          v-model="element.options.defaultValue"
          :disabled="element.options.disabled"
          :show-alpha="element.options.showAlpha"
        ></el-color-picker>
      </template>

      <template v-if="element.ctrlType == 'select'">
        <el-select
          v-model="element.options.defaultValue"
          :disabled="element.options.disabled"
          :multiple="element.options.multiple"
          :clearable="element.options.clearable"
          :placeholder="element.options.placeholder"
          style="width: 100%"
        >
          <el-option
            v-for="item in element.options.options"
            :key="item.value"
            :value="item.value"
            :label="element.options.showLabel ? item.label : item.value"
          ></el-option>
        </el-select>
      </template>

      <template v-if="element.ctrlType == 'switch'">
        <el-switch
          style="display: block"
          v-model="element.options.defaultValue"
          active-color="#13ce66"
          inactive-color="#ff4949"
          :active-value="element.options.activeValue"
          :inactive-value="element.options.inactiveValue"
          :active-text="element.options.activeText"
          :inactive-text="element.options.inactiveText"
          :disabled="element.options.disabled"
        ></el-switch>
      </template>

      <template v-if="element.ctrlType == 'slider'">
        <el-slider
          v-model="element.options.defaultValue"
          :min="element.options.min"
          :max="element.options.max"
          :disabled="element.options.disabled"
          :step="element.options.step"
          :show-input="element.options.showInput"
          :range="element.options.range"
          style="width: 100%"
        ></el-slider>
      </template>

      <template v-if="element.ctrlType == 'imgupload'">
        <fm-upload
          v-model="element.options.defaultValue"
          :disabled="element.options.disabled"
          style="width: 100%"
          :width="element.options.size.width"
          :height="element.options.size.height"
          token="xxx"
          domain="xxx"
        ></fm-upload>
      </template>

      <template v-if="element.ctrlType == 'cascader'">
        <!-- <el-cascader
          v-model="element.options.defaultValue"
          :disabled="element.options.disabled"
          :clearable="element.options.clearable"
          :placeholder="element.options.placeholder"
          :style="{width: element.options.width}"
          :options="element.options.remoteOptions"
        ></el-cascader>-->
        <ht-select
          :placeholder="element.options.placeholder"
          v-model="element.options.defaultValue"
          :options="[]"
        />
      </template>

      <template v-if="element.ctrlType == 'editor'">
        <vue-editor
          v-model="element.options.defaultValue"
          style="width: 100%"
        ></vue-editor>
      </template>

      <template v-if="element.ctrlType == 'blank'">
        <div
          style="height: 50px;color: #999;background: #eee;line-height:50px;text-align:center;"
        >
          {{ $t("fm.components.fields.blank") }}
        </div>
      </template>

      <template v-if="element.ctrlType == 'property-text'">
        <font
          :style="{
            fontWeight: element.options.boldText ? 'bold' : 'normal',
            color: element.options.textColor
              ? element.options.textColor
              : '#000000',
            fontSize: element.options.textSize + 'px'
          }"
        >
          <span v-html="element.options.textValue"></span>
        </font>
      </template>

      <template v-if="element.ctrlType == 'text'">
        <font
          :style="{
            fontWeight: element.options.boldText ? 'bold' : 'normal',
            color: element.options.textColor
              ? element.options.textColor
              : '#000000',
            fontSize: element.options.textSize + 'px'
          }"
        >
          <span v-html="element.options.textValue"></span>
        </font>
      </template>

      <template v-if="element.ctrlType == 'currency'">
        <ht-input
          type="number"
          v-model="element.options.defaultValue"
          style="width: 100%"
          :placeholder="element.options.placeholder"
          :step="element.options.step"
          :min="element.options.min"
          :max="element.options.max"
        />
      </template>

      <template v-if="element.ctrlType == 'selector'">
        <ht-demension
          v-model="element.options.defaultValue"
          quickSearchProps
          :placeholder="element.options.placeholder"
          style="width: 100%"
        />
      </template>

      <template v-if="element.ctrlType == 'related-process'">
        <img
          src="../../../src/assets/img/flowList.svg"
          style="width:100%;height:100%;"
          alt
        />
      </template>

      <template v-if="element.ctrlType == 'process-attachments'">
        资料分类展示
      </template>

      <template v-if="element.ctrlType == 'dialog'">
        <el-input
          v-if="element.options.customDialogjson.isShowInput"
          :placeholder="element.options.placeholder"
          style="width: 100%"
          v-model="element.options.defaultValue"
          class="input-with-select"
        >
          <el-button
            slot="append"
            :icon="element.options.customDialogjson.icon"
            >{{ element.options.customDialogjson.name }}</el-button
          >
        </el-input>
        <el-button v-else>{{
          element.options.customDialogjson.name
        }}</el-button>
      </template>

      <template v-if="element.ctrlType == 'relation'">
        <ht-select
          :placeholder="element.options.placeholder"
          v-model="element.options.defaultValue"
          :options="[]"
        />
      </template>

      <template v-if="element.ctrlType == 'attachment'">
        <el-input
          v-model="element.options.defaultValue"
          class="input-with-select"
        >
          <el-button slot="append" icon="el-icon-upload2"></el-button>
        </el-input>
      </template>

      <template v-if="element.ctrlType == 'mobileattachment'">
        <el-input
          v-model="element.options.defaultValue"
          class="input-with-select"
        >
          <el-button slot="append" icon="el-icon-upload2"></el-button>
        </el-input>
      </template>

      <template v-if="element.ctrlType == 'immediate-single'">
        <ht-input
          v-model="element.options.defaultValue"
          :validate="element.options.validate"
          style="width: 100%"
          :placeholder="element.options.placeholder"
          :disabled="element.options.disabled"
        />
      </template>

      <template v-if="element.ctrlType == 'button'">
        <template v-if="element.options.bindEventjson.isShowInput">
          <el-input
            :placeholder="element.options.placeholder"
            v-model="element.options.defaultValue"
            class="input-with-select"
          >
            <el-button
              slot="append"
              :icon="element.options.bindEventjson.icon"
              >{{ element.options.bindEventjson.name }}</el-button
            >
          </el-input>
        </template>
      </template>

      <template v-if="element.ctrlType == 'immediate-textarea'">
        <ht-input
          type="textarea"
          :rows="element.options.height ? element.options.height : 2"
          v-model="element.options.defaultValue"
          style="width: 100%"
          :disabled="element.options.disabled"
          :placeholder="element.options.placeholder"
        />
      </template>

      <template v-if="element.ctrlType == 'dic'">
        <ht-select
          :placeholder="element.options.placeholder"
          style="width: 100%"
          v-model="element.options.defaultValue"
          :options="[]"
        />
      </template>
      <template v-if="element.ctrlType == 'dropdown'">
        <ht-select
          :placeholder="element.options.placeholder"
          v-model="element.options.defaultValue"
          style="width: 100%"
          :options="[]"
        />
      </template>
      <template v-if="element.ctrlType == 'autocomplete'">
        <el-autocomplete
          v-model="element.options.inputVal"
          :fetch-suggestions="element.options.querySearchAsync"
          :validate="element.options.inputValidate"
          :style="element.options.style"
          :placeholder="element.options.placeholder"
          :name="element.options.inputName"
        />
      </template>
      <template v-if="element.ctrlType == 'eip-cascader'">
        <el-cascader
          v-model="element.options.inputVal"
          :validate="element.options.inputValidate"
          :style="element.options.style"
          :placeholder="element.options.placeholder"
          :name="element.options.inputName"
          :disabled="element.options.disabled"
          :clearable="element.options.clearable"
          :options="element.options.remoteOptions"
        />
      </template>
      <template v-if="element.ctrlType == 'image'">
        <img :src="imgSrc" />
      </template>
    </ht-form-item>

    <el-popover placement="bottom" width="80" trigger="hover">
      <div style="text-align: center; margin: 0">
        <el-button
          size="mini"
          type="text"
          v-if="element.parentNodeType != 'sub'"
          @click="onCopy('_me.data.' + element.fieldPath)"
          >复制路径</el-button
        >
        <el-button
          type="text"
          size="mini"
          @click="
            onCopy(`_me.permission.fields.${element.tableName}.${element.name}`)
          "
          >复制权限</el-button
        >
      </div>
      <p slot="reference" class="fieldPath">{{ element.fieldPath }}</p>
    </el-popover>

    <div
      class="widget-view"
      style="overflow-x: auto; overflow-y: hidden; padding: 15px;"
      v-if="element.ctrlType == 'iframe'"
      :class="{ active: selectWidget.key == element.key }"
    >
      <iframe
        v-if="element.options.iframeSrc"
        :src="element.options.iframeSrc"
        :height="element.options.iframeSrcHeight"
        :width="element.options.iframeSrcWidth"
        :style="'border-color:' + element.options.lableColor"
        :frameborder="element.options.frameborder"
      />
      <div class="iframe-empty__div" v-else>请设置iframe的链接地址</div>
    </div>

    <div v-if="element.noTitle">
      <div
        class="widget-view"
        :class="{ active: selectWidget.key == element.key }"
        v-if="element.ctrlType == 'milepost'"
      >
        <el-steps :active="0" finish-status="success" align-center>
          <el-step
            v-for="(col, colIndex) in element.options.steps"
            :key="colIndex"
            :title="col.title"
            :description="col.description"
          ></el-step>
        </el-steps>
      </div>
      <div
        v-if="element.ctrlType == 'button'"
        class="widget-view"
        :class="{ active: selectWidget.key == element.key }"
      >
        <el-button :icon="element.options.bindEventjson.icon">{{
          element.options.bindEventjson.name
        }}</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import req from "@/request.js";
import WidgetFormBus from "@/components/form/bus/WidgetFormBus.js";
import deepmerge from "deepmerge";
import { copyText } from "@/helper/copyText.js";
export default {
  props: ["element", "select", "index", "data"],
  data() {
    return {
      selectWidget: this.select
    };
  },
  computed: {
    imgSrc: function(state) {
      return this.getImgSrc(this.element);
    }
  },
  mounted() {
    const me_ = this;
    WidgetFormBus.$on("changeCtrlType", obj => {
      if (obj.key === me_.element.key) {
        const key =
          Date.parse(new Date()) + "_" + Math.ceil(Math.random() * 99999);
        obj.key = key;
        obj.model = obj.ctrlType + "_" + key;
        me_.selectWidget = obj;
        me_.$set(me_.data.list, me_.index, obj);
      }
    });
  },
  methods: {
    onCopy(text) {
      copyText(text, res => {
        console.log(`复制成功：${res}`);
      });
    },
    getImgSrc(obj) {
      var src = obj.options.imgSrc;
      if (obj.options.isDisplay) {
        var fileJson = obj.options.fileJson;
        if (fileJson) {
          var json = JSON.parse(fileJson);
          src =
            req.getContext().portal +
            "/system/file/v1/downloadFile?fileId=" +
            json[0].id;
        }
      }
      return src;
    },

    handleSelectWidget(index) {
      this.selectWidget = this.data.list[index];
    },
    handleWidgetDelete(index) {
      if (this.data.list.length - 1 === index) {
        if (index === 0) {
          this.selectWidget = { options: { validateType: "" } };
        } else {
          this.selectWidget = this.data.list[index - 1];
        }
      } else {
        this.selectWidget = this.data.list[index + 1];
      }

      this.$nextTick(() => {
        this.data.list.splice(index, 1);
      });
    },
    handleWidgetClone(index) {
      let cloneData = deepmerge({}, this.data.list[index], { clone: true });

      cloneData.key =
        Date.parse(new Date()) + "_" + Math.ceil(Math.random() * 99999);

      this.data.list.splice(index, 0, cloneData);

      this.$nextTick(() => {
        this.selectWidget = this.data.list[index + 1];
      });
    }
  },
  watch: {
    select(val) {
      this.selectWidget = val;
    },
    selectWidget: {
      handler(val) {
        this.$emit("update:select", val);
      },
      deep: true
    }
  }
};
</script>
<style lang="scss" scoped>
@import "@/assets/css/form-editor.scss";

div.widget-view {
  padding: 10px 0;
  position: relative;
}

.widget-view.active {
  outline: 1px solid $--color-primary;
  background: #fefefe;
}
.label-font-weight {
  font-weight: bold;
}
.iframe-empty__div {
  text-align: center;
  font-weight: bold;
  font-size: 24px;
  color: #ccc;
}
.fieldPath {
  color: gray;
  font-size: 12px;
  transform: scale(0.8);
  display: inline-block;
  position: relative;
  z-index: 99;
  cursor: pointer;
}
</style>
