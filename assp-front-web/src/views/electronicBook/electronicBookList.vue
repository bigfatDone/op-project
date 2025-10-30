<template>
  <div>
    <general-activity-list
      :searchParams.sync="searchParams"
      :paramsConfig="paramsConfig"
      :buttonConfig="buttonConfig"
      :tableHeader="tableHeader"
      @handleClick="handleClick"
      ref="generalActivityListRef"
    ></general-activity-list>
  </div>
</template>
<script>
import generalActivityList from "@/components/generalActivityList";

import { defineComponent, ref } from "vue-demi";
import viewElectronicBookList from "./components/ViewElectronicBookList";
import activity from "@/api/activity";
import moment from "moment";
import { useRouter, useRoute } from "@/hooks/useVueApi";

export default defineComponent({
  name: "electronicBookList",
  components: {
    generalActivityList
  },
  setup() {
    const router = useRouter();
    const generalActivityListRef = ref(null);
    const classifyTree = ref([]);
    const tableHeader = ref([
      {
        prop: "name",
        label: "电子书籍名称",
        template: (h, props) => {
          return h(
            "el-link",
            {
              on: {
                click: () => {
                  handleClick({ type: "view", row: props.row });
                }
              },
              style: {
                color: "var(--primary-color)",
                fontSize: "12px"
              }
            },
            [props.row.name]
          );
        }
      },
      {
        prop: "categoryName",
        label: "分类"
      },
      {
        prop: "id",
        label: "有效时间",
        template: (h, props) => {
          return h(
            "div",
            {
              style: {
                color: props.row.download == "true" ? "##a1aaa5" : "#4b4545"
              }
            },
            [
              h(
                "span",
                moment(props.row.startDt).format("YYYY-MM-DD HH:mm:ss")
              ),
              h("span", " 至 "),
              h("span", moment(props.row.endDt).format("YYYY-MM-DD HH:mm:ss"))
          ]);
        }
      },
      {
        prop: "download",
        label: "是否已下载",
        width: 120,
        template: (h, props) => {

          return h(
            "div",
            {
              style: {
                color: props.row.download == "true" ? "##a1aaa5" : "#4b4545"
              }
            },
            [h("span", props.row.download == true ? "已下载" : "未下载")]
          );
        }
      },
      {
        prop: "onlineDt",
        label: "上线时间",
        template: (h, props) => {
          let txt =
            props.row.status == 2
              ? moment(props.row.onlineDt).format("YYYY-MM-DD HH:mm:ss")
              : "-";
          return h(
            "div",
            {
              style: {
                color: props.row.download == "true" ? "##a1aaa5" : "#4b4545"
              }
            },
            txt
          );
        }
      },
      {
        prop: "creator",
        label: "创建人"
      }
    ]);
    const paramsConfig = ref([
      {
        formType: "select",
        key: "isDownload",
        style: { width: "220px" },
        placeholder: "请选择是否已下载",
        options: [
          {
            label: "未下载",
            value: "false"
          },
          {
            label: "已下载",
            value: "true"
          }
        ],
        type: "base"
      },
      {
        formType: "tree",
        key: "categoryIdList",
        style: { width: "200px" },
        placeholder: "请选择分类",
        options: [],
        showAllLevels: true,
        emitPath: true,
        multiple: false,
        type: "base"
      },
      {
        formType: "input",
        key: "name",
        style: { width: "220px" },
        placeholder: "请输入电子书名称",
        type: "base"
      }
    ]);
    const searchParams = ref({
      isDownload: "",
      categoryIdList: [],
      name: ""
    });
    const buttonConfig = ref([
      {
        type: "list",
        diyJs: false,
        show: true,
        label: "获取列表",
        url: "/apply/ebook/pageByAuth"
      },
      {
        type: "view",
        diyJs: false,
        show: false,
        dialogTitle: "电子书籍详情",
        label: "查看",
        url: "/apply/ebook/{id}/get"
      }
    ]);
    function handleClick(params) {
      if (
        params.type === "add" ||
        params.type === "edit" ||
        params.type === "view"
      ) {
        addOrEditClick({
          ...params,
          title: getTypeValue(params.type).dialogTitle,
          router
        });
      }
      console.log(params);
    }

    function addOrEditClick(params) {
      const { type, row: detail, title, router } = params;
      viewElectronicBookList({ type, detail, title, router }).then(form => {
        generalActivityListRef.value.search();
      });
    }
    async function getClassifyTree() {
      const params = {
        businessType: "E_BOOK",
        pageSize: 100,
        pageNo: 1
      };
      let res = await activity.getCategoryList(params);
      paramsConfig.value[1].options = res.data;
    }
    function getTypeValue(type) {
      return buttonConfig.value.find(item => item.type === type) || {};
    }
    getClassifyTree();
    return {
      paramsConfig,
      tableHeader,
      searchParams,
      classifyTree,
      handleClick,
      buttonConfig,
      generalActivityListRef
    };
  }
});
</script>
<style lang="scss" scoped></style>
