<template>
  <div
    class="widget-form-item"
    v-if="canConfig"
    :class="{ ctrl_text: element.ctrlType === 'text' }"
  >
    <div class="widget-mask" @click.capture="handleSelectWidget(index)"></div>
    <div
      class="drag-widget"
      title="拖拽"
      v-if="selectWidget.key == element.key"
    >
      <i class="icon-drag"></i>
    </div>
    <!-- <div class="widget-view-action" v-if="selectWidget.key == element.key && $route.query.modify"> -->
    <!-- <i
        class="icon-copy"
        title="复制"
        @click.stop="handleWidgetClone(index)"
      ></i> -->
    <!-- <el-divider direction="vertical"></el-divider> -->
    <!-- <i
        class="icon-trash"
        title="删除"
        @click.stop="handleWidgetDelete(index)"
      ></i> -->
    <!-- </div> -->
    <div
      class="widget-view"
      :class="{ active: selectWidget.key == element.key }"
      v-if="
        element &&
          element.key &&
          element.ctrlType != 'iframe' &&
          !element.noTitle &&
          !element.options.hideCtrl
      "
      :label-width="element.options.labelstyleWidth"
      :label-height="element.options.labelstyleHeight"
    >
      <el-button size="mini" :class="buttonType">{{
        element.desc_zh || element.desc
      }}</el-button>
    </div>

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
export default {
  props: ["element", "select", "index", "data", "entityField"],
  data() {
    return {
      selectWidget: this.select,
      canConfig: true
    };
  },
  computed: {
    imgSrc: function(state) {
      return this.getImgSrc(this.element);
    },
    isEntityFiled() {
      if (this.entityField) {
        const index = this.entityField.findIndex(item => {
          return item.name === this.element.name;
        });
        return index > -1;
      }
      return false;
    },
    buttonType() {
      let className = "";
      if (this.element.options.hideCtrl) className = "infoFiled"; // 隐藏字段
      if (this.element.options.canEdit) className += " editFiled"; // 可编辑字段
      if (!this.element.options.canEdit) className += " systemFiled"; // 系统字段
      if (this.isEntityFiled) className += " entityFiled"; // 自定义字段 或者 普通不可以编辑字段
      if (
        this.element.parentNodeType &&
        this.element.parentNodeType === "sub"
      ) {
        className += " sub";
      }
      if (this.element.ctrlType === "text") {
        className += " ctrl_text";
      }
      return className;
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
    // me_.canConfig = !(
    //   me_.data &&
    //   me_.data.list.length > 0 &&
    //   me_.data.list[0].options &&
    //   me_.data.list[0].options.cannotConfig
    // );
    // me_.canConfig = !me_.element.options.cannotConfig;
  },
  methods: {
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
.widget-form-item {
  display: inline-block;
}
div.widget-view {
  padding: 10px 0;
  position: relative;
}
.ctrl_text {
  width: 100%;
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
.infoFiled {
  color: #999;
  background: #f8f8f8 !important;
  border: 1px solid #ccc;
}
.editFiled {
  color: #02a7f0;
  border: 1px solid #02a7f0;
}
.systemFiled {
  color: #000000;
  background: #fff !important;
  border: 1px dashed #000000;
}
.entityFiled {
  color: #02a7f0 !important;
  border: 1px dashed #027db4;
}
// .sub {
//   background-color: #d9fba5;
// }
</style>
