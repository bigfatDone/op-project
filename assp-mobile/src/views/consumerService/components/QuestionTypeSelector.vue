<script>
import req from "@/request";
import { onMounted, ref, defineComponent } from "@vue/composition-api";
import { computed } from "vue-demi";
import fastClickAttach, { destroyFastClick } from "@/helper/fastClickAttach";

export default defineComponent({
  name: "questionTypeSelector",
  model: {
    name: "value",
    event: "update"
  },
  props: {
    value: {
      type: String,
      default: ""
    },
    isEdit: {
      type: Boolean,
      default: false
    }
  },
  setup(props, ctx) {
    const question_type = ref([]);
    const fastClicks = ref([]);

    onMounted(async () => {
      const { data } = await getUCDictCOTreeListByRegexpLeftCode();
      question_type.value = data[0].children;
    });

    const questionType = computed({
      get: function() {
        if (!props.value) return [];
        return props.value.split(",");
      },
      set: function(val) {
        ctx.emit("update", val.join(","));
      }
    });

    function getUCDictCOTreeListByRegexpLeftCode() {
      return req
        .get(
          window.apiageway +
            `/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode?code=ROOT_ASSP_CS_question_type`,
          {
            type: "MARKET"
          }
        )
        .then(res => res.data);
    }

    function visibleChange() {
      const els = document.getElementsByClassName("el-select-dropdown");
      fastClicks.value.push(...fastClickAttach(els));
    }
    function getQuestionTypeName() {
      let questionTypeName = [];
      if (this.questionType && this.questionType.length) {
        this.questionType.forEach(item => {
          const itemObj = this.question_type.find(x => x.value === item);
          questionTypeName.push(itemObj.label);
        });
      }
      return questionTypeName.length ? questionTypeName.join(",") : "暂无";
    }

    return {
      question_type,
      questionType,
      fastClicks,
      visibleChange,
      getQuestionTypeName
    };
  },
  destroyed() {
    destroyFastClick(this.fastClicks);
  }
});
</script>

<template>
  <div style="width: 100%;" ref="select1">
    <template v-if="isEdit">
      <el-select
        v-model="questionType"
        placeholder="请选择问题类型"
        style="width: 100%;"
        @visible-change="visibleChange"
        multiple
      >
        <el-option
          v-for="(item, i) in question_type"
          :key="i"
          :value="item.value"
          :label="item.label"
          >{{ item.label }}</el-option
        >
      </el-select>
    </template>
    <template v-else>
      <span style="color: #333333;"> {{ getQuestionTypeName() }}</span>
    </template>
  </div>
</template>

<style scoped>
::v-deep .el-input__suffix-inner .el-icon-arrow-up {
  color: var(--primary-color);
  font-weight: 600;
  font-size: 20px;
}
</style>
