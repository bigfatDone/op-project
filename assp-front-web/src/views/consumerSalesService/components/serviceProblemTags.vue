<template>
  <div>
    <div v-if="!getNodeFormKeyInputShowAuth(startPageType, 'label')">
      <span>{{ label }}</span>
    </div>
    <div v-else>
      <el-tag
        :key="index"
        v-for="(tag, index) in userTagLists"
        :type="tag.type"
        :disable-transitions="false"
        @click="selectTag(tag)"
        @close="handleClose(tag)"
      >
        {{ tag.name }}
      </el-tag>
      <el-input
        class="input-new-tag"
        v-if="inputVisible"
        v-model="inputValue"
        ref="saveTagInput"
        size="small"
        @keyup.enter.native="handleInputConfirm"
        @blur="handleInputConfirm"
      >
      </el-input>
      <el-button
        v-else-if="getNodeFormKeyInputShowAuth(startPageType, 'label')"
        class="button-new-tag"
        size="small"
        @click="showInput"
        >+添加</el-button
      >
    </div>
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  getCurrentInstance,
  onMounted
} from "@vue/composition-api";
import formKeyAuth from "@/views/consumerSalesService/hooks/formKeyAuth";
import { useRoute } from "@/hooks/useVueApi";

export default defineComponent({
  props: {
    pageType: {
      type: Number,
      default: null
    },
    label: {
      type: String,
      default: null
    },
    serverType: {
      type: String,
      default: null
    }
  },
  setup(props, { emit }) {
    const {
      getNodeFormKeyDisableAuth,
      getNodeFormKeyInputShowAuth,
      getNodeFormKeyShowAuth
    } = formKeyAuth();
    const { proxy } = getCurrentInstance();
    const inputVisible = ref(false);
    const inputValue = ref("");
    const userTagLists = ref([
      { name: "商场服务", type: "info", status: false },
      { name: "安装问题", type: "info", status: false },
      { name: "售后问题", type: "info", status: false },
      { name: "服务态度差", type: "info", status: false },
      { name: "商场未及时跟进", type: "info", status: false },
      { name: "处理周期过长", type: "info", status: false }
    ]);
    const route = useRoute();
    let startPageType = route.query.pageType
      ? parseInt(route.query.pageType)
      : props.pageType;
    const showInput = () => {
      inputVisible.value = true;
      proxy.$nextTick(_ => {
        proxy.$refs.saveTagInput.$refs.input.focus();
      });
    };
    const handleInputConfirm = () => {
      if (inputValue.value) {
        userTagLists.value.push({
          name: inputValue.value,
          type: "warning",
          status: true
        });
        let tags = [];
        userTagLists.value.map(item => {
          if (item.status) {
            tags.push(item.name);
          }
        });
        emit("sendInTags", tags.join("|"));
      }
      inputVisible.value = false;
      inputValue.value = "";
    };
    const selectTag = tag => {
      let tags = [];
      if (tag.type === "info") {
        tag.type = "warning";
        tag.status = true;
      } else {
        tag.type = "info";
        tag.status = false;
      }
      userTagLists.value.map(item => {
        if (item.status) {
          tags.push(item.name);
        }
      });
      emit("sendInTags", tags.join("|"));
    };
    onMounted(() => {
      if (props.label) {
        let labels = props.label.split("|");
        labels.forEach((list, index) => {
          userTagLists.value.map(item => {
            if (item.name === list) {
              item.type = "warning";
              item.status = true;
            }
          });
          if (!userTagLists.value.some(val => val.name == list)) {
            userTagLists.value.push({
              name: list,
              type: "warning",
              status: true
            });
          }
        });
      }
    });
    return {
      userTagLists,
      inputVisible,
      inputValue,
      startPageType,
      showInput,
      handleInputConfirm,
      selectTag,
      getNodeFormKeyDisableAuth,
      getNodeFormKeyInputShowAuth,
      getNodeFormKeyShowAuth
    };
  }
});
</script>

<style lang="scss" scoped>
.el-tag {
  margin-right: 5px;
  cursor: pointer;
}
</style>
