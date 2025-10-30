<template>
  <div>
    <ht-date
      ref="mobileDate"
      v-model="inputVal"
      :validate="inputValidate"
      :defaultTime="defaultTime"
      :name="inputName"
      :showDate="showDate"
      :showDjsSchedule="showDjsSchedule"
      :day="day"
      :format="inputFormat"
      :model-expression="modelExpression"
      :value-format="format"
      :permission="permission"
      :pickerOptions="pickerOptions"
      v-if="selectType == 'date'"
    />
    <ht-time-select
      ref="mobileTimeSelect"
      v-model="inputVal"
      :showDjsSchedule="showDjsSchedule"
      :pickerOptions="pickerOptions"
      :permission="permission"
      :model-expression="modelExpression"
      :validate="inputValidate"
      v-if="selectType == 'select'"
    />
    <ht-time-picker
      ref="mobileTimePicker"
      v-model="inputVal"
      :showDjsSchedule="showDjsSchedule"
      :pickerOptions="pickerOptions"
      :permission="permission"
      :model-expression="modelExpression"
      :validate="inputValidate"
      v-if="selectType == 'picker'"
    />
    <template v-if="selectType == 'year'">
      <el-date-picker
        v-if="['b', 'w'].includes(permission)"
        v-model="inputVal"
        type="year"
        placeholder="选择年"
        value-format="yyyy"
      >
      </el-date-picker>
      <span v-else>{{ inputVal }}</span>
    </template>
  </div>
</template>
<script>
import utils from "@/utils.js";
import hotentUtils from "@/hotent-ui-util.js";
import { handleFrontJSValidateString } from "@/validate";
import { mapState } from "vuex";

export default {
  name: "eip-date",
  props: [
    "validate",
    "defaultTime",
    "name",
    "value",
    "permission",
    "selectType",
    "showDate",
    "showDjsSchedule",
    "day",
    "inputFormat",
    "modelExpression",
    "format"
  ],
  data() {
    return {
      type: "datetime",
      pickerOptions: {},
      compareType: "daterangestart,daterangeend,datemorethan,datelessthan,",
      newValidate: null,
      subIndex: null
    };
  },
  computed: {
    ...mapState({
      storeDjsId: state => state.dj.storeDjsId
    }),
    inputVal: {
      get: function() {
        return this.value;
      },
      set: function(val) {
        this.$emit("input", val);
        this.triggerChange();
      }
    },
    inputName: function() {
      let labeldesc = "";
      if (
        this.$slots &&
        this.$slots.labeldesc &&
        this.$slots.labeldesc[0].children &&
        this.$slots.labeldesc[0].children[0].text
      ) {
        labeldesc = this.$slots.labeldesc[0].children[0].text;
        return this.name ? this.name : utils.getName() + "-" + labeldesc;
      } else {
        return this.name ? this.name : utils.getName();
      }
    },
    inputValidate: function() {
      if (this.newValidate) {
        return this.newValidate;
      }
      const validateStr = handleFrontJSValidateString(
        this.validate,
        this.subIndex
      );
      return validateStr;
    }
  },
  watch: {
    showDjsSchedule(nval) {
      if (nval) {
        this.getDjsSchedule(nval);
      }
    },
    storeDjsId: {
      handler(nval) {
        if (nval) {
          this.getDjsSchedule(nval);
        }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    if (this.showDjsSchedule) {
      this.getDjsSchedule(this.showDjsSchedule);
    }
    var res = hotentUtils.getSubScopeElAndIndex(this.$el);
    this.subIndex = res.index;
  },
  created() {},
  methods: {
    getDjsSchedule(val) {
      this.$http
        .get("${portal}/assp/djsSchedule/v1/getListByDjsId?djsId=" + val)
        .then(res => {
          const dateList = res.data;
          this.pickerOptions = {
            cellClassName(currentDate) {
              const current = currentDate.getTime();
              const today = utils.formatDateYear(new Date());
              if (current === new Date(today).getTime()) {
                return "djs-today";
              }
              let statusSet = new Set();
              dateList.map(item => {
                const start = new Date(
                  item.startTime.replace(/-/g, "/")
                ).getTime();
                const end = new Date(item.endTime.replace(/-/g, "/")).getTime();
                if (current >= start && current <= end) {
                  statusSet.add("djs-" + item.status);
                }
              });
              return [...statusSet].join(" ");
            }
          };
        });
    },
    triggerChange() {
      setTimeout(() => {
        if (
          this.$refs.inputEl &&
          this.$refs.inputEl.$children &&
          this.$refs.inputEl.$children.length >= 1
        ) {
          let elDate = this.$refs.mobileDate.$children[1];
          elDate.$validator.validate("custom-form." + elDate.fieldName);
        }
      }, 1);
    }
  }
};
</script>
<style lang="scss" scoped>
div[aria-invalid="true"] >>> .el-input__inner,
div[aria-invalid="true"] >>> .el-input__inner:focus {
  border-color: #f56c6c;
}
</style>
