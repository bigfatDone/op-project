<script>
import req from "@/request";
import { onMounted, ref, defineComponent } from "@vue/composition-api";
import { computed } from "vue-demi";

export default defineComponent({
  name: "marketDescriptionSelector",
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
    const common_expression = ref([]);
    const marketDescriptionField = ref(null);

    onMounted(async () => {
      const { data } = await getUCDictCOTreeListByRegexpLeftCode();
      common_expression.value = data[0].children;
    });

    const marketDescription = computed({
      get: function() {
        return props.value;
      },
      set: function(val) {
        ctx.emit("update", val);
      }
    });

    function getUCDictCOTreeListByRegexpLeftCode() {
      return req
        .get(
          window.apiageway +
            `/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode?code=ROOT_ASSP_CS_common_expression`,
          {
            type: "MARKET"
          }
        )
        .then(res => res.data);
    }

    function addItem(item) {
      marketDescription.value += item.value + "，";
      marketDescriptionField.value.focus();
    }
    return {
      common_expression,
      marketDescription,
      marketDescriptionField,
      addItem
    };
  }
});
</script>

<template>
  <div>
    <template v-if="isEdit">
      <van-field
        autofocus
        autosize
        clearable
        type="textarea"
        placeholder="请输入..."
        row="3"
        v-model="marketDescription"
        ref="marketDescriptionField"
      ></van-field>
      <ul style="display: flex;flex-wrap: wrap; gap: 10px;margin-top: 10px">
        <van-button
          color="var(--primary-color)"
          type="primary"
          size="small"
          plain
          round
          v-for="(item, i) in common_expression"
          :key="i"
          @click="addItem(item)"
          >{{ item.value }}</van-button
        >
      </ul>
    </template>
    <template v-else>
      <div style="padding: 10px; background-color: #f5f5f5;">
        {{ marketDescription || "暂无" }}
      </div>
    </template>
  </div>
</template>

<style scoped></style>
