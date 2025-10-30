<template>
  <div>
    <ElectronicBookManage
      :searchParams.sync="searchParams"
      :paramsConfig="paramsConfig"
      :buttonConfig="buttonConfig"
      :tableHeader="tableHeader"
      @handleClick="handleClick"
      ref="electronicBookManage"
    ></ElectronicBookManage>
  </div>
</template>
<script>
import ElectronicBookManage from "./components/ElectronicBookManage";

import { defineComponent, ref, onMounted } from "vue-demi";
import AddElectronicBook from "./components/AddElectronicBook";
import moment from "moment";
import activity from "@/api/activity";
import { Message } from "element-ui";

export default defineComponent({
  name: "electronicBookManage",
  components: {
    ElectronicBookManage
  },
  setup() {
    const electronicBookManage = ref(null);
    const tableHeader = ref([
      {
        type: "selection",
        width: 50
      },
      {
        prop: "name",
        width: 280,
        label: "电子书籍名称"
      },
      {
        prop: "categoryName",
        width: 120,
        label: "分类"
      },
      {
        prop: "id",
        label: "有效时间",
        width: 280,
        template: (h, props) => {
          return h("div", [
            h("span", moment(props.row.startDt).format("YYYY-MM-DD HH:mm:ss")),
            h("span", " 至 "),
            h("span", moment(props.row.endDt).format("YYYY-MM-DD HH:mm:ss"))
          ]);
        }
      },
      {
        prop: "status",
        label: "状态",
        width: 120,
        template: (h, props) => {
          const enums = ["草稿", "下线", "上线"];
          return h("div", [h("span", enums[props.row.status])]);
        }
      },
      {
        prop: "downloadTimes",
        label: "下载次数",
        width: 80
      },
      {
        prop: "onlineDt",
        label: "上线时间",
        width: 180,
        template: (h, props) => {
          let txt =
            props.row.status == 2
              ? moment(props.row.onlineDt).format("YYYY-MM-DD HH:mm:ss")
              : "-";
          return h("div", txt);
        }
      },
      {
        prop: "lastUpdator",
        label: "更新人",
        width: 160
      },
      {
        prop: "lastUpdateDt",
        label: "更新时间",
        type: "date",
        width: 180
      },
      {
        prop: "creator",
        label: "创建人",
        width: 120
      },
      {
        prop: "createDt",
        label: "创建时间",
        type: "date",
        width: 180
      }
    ]);
    const paramsConfig = ref([
      {
        formType: "select",
        key: "status",
        style: { width: "220px" },
        placeholder: "请选择状态",
        options: [
          {
            label: "草稿",
            value: 0
          },
          {
            label: "下线",
            value: 1
          },
          {
            label: "上线",
            value: 2
          }
        ],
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
      status: "",
      name: ""
    });
    const buttonConfig = ref([
      {
        type: "list",
        diyJs: false,
        show: true,
        label: "获取列表",
        url: "/apply/ebook/page"
      },
      {
        type: "add",
        diyJs: true,
        show: true,
        label: "新建电子书",
        dialogTitle: "新建电子书",
        msg: "新建电子书成功",
        url: "/apply/ebook/create"
      },
      {
        type: "edit",
        diyJs: true,
        show: true,
        label: "编辑",
        dialogTitle: "编辑电子书",
        msg: "编辑电子书成功",
        url: "/apply/ebook/update"
      },
      {
        type: "view",
        diyJs: true,
        show: true,
        label: "查看",
        dialogTitle: "查看电子书",
        msg: "查看电子书成功",
        url: "/apply/ebook/{id}/get"
      },
      {
        type: "down",
        diyJs: false,
        show: true,
        label: "下线",
        msg: "下线成功",
        url: "/apply/ebook/updateStatus"
      },
      {
        type: "up",
        diyJs: false,
        show: true,
        label: "上线",
        msg: "上线成功",
        url: "/apply/ebook/updateStatus"
      },
      {
        type: "delete",
        diyJs: false,
        show: true,
        label: "删除",
        msg: "删除成功",
        url: "/apply/ebook/delete"
      },
      {
        type: "exportOne",
        diyJs: false,
        show: true,
        label: "导出下载明细",
        msg: "导出下载明细成功",
        url: "/apply/ebook/export/downloadDetail"
      },
      {
        type: "batchDown",
        diyJs: false,
        show: true,
        label: "批量下线",
        msg: "批量下线成功",
        url: "/apply/ebook/updateStatus"
      },
      {
        type: "batchUp",
        diyJs: false,
        show: true,
        label: "批量上线",
        msg: "批量上线成功",
        url: "/apply/ebook/updateStatus"
      },
      {
        type: "batchDelete",
        diyJs: false,
        show: true,
        label: "批量删除",
        msg: "批量删除成功",
        url: "/apply/ebook/delete"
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
          title: getTypeValue(params.type).dialogTitle
        });
      }
      console.log(params);
    }

    async function addOrEditClick(params) {
      const { type, row: detail, title } = params;
      const classifyTree = await getClassifyTree();
      AddElectronicBook({ type, detail, title, classifyTree }).then(form => {
        electronicBookManage.value.loading = true;
        const params = { ...form };
        params.receiver = JSON.stringify(params.receiver);
        params.attachments = JSON.stringify(params.attachments);
        delete params.isTrusted;
        if (params.id) {
          if (params.status == 0) params.status = 2;
          // 编辑
          activity.editActivity(params, getTypeValue("edit").url).then(res => {
            if (res.status) {
              releaseDownload(
                detail.attachments,
                params.attachments,
                params.id
              );
              Message.success(getTypeValue("edit").msg);
              electronicBookManage.value.search();
            }
          });
        } else {
          // 新增
          if (params.status === "") params.status = 2;
          delete params.id;
          activity.createActivity(params, getTypeValue("add").url).then(res => {
            if (res.status) {
              Message.success(getTypeValue("add").msg);
              electronicBookManage.value.search();
            }
          });
        }
      });
    }
    async function getClassifyTree() {
      const params = {
        businessType: "E_BOOK",
        pageSize: 100,
        pageNo: 1
      };
      let res = await activity.getCategoryList(params);
      return res.data;
    }
    function releaseDownload(oldAttachments, newAttachments, id) {
      let oldAttachmentVal = JSON.parse(oldAttachments)[0];
      let newAttachmentVal = JSON.parse(newAttachments)[0];
      if (oldAttachmentVal.uid !== newAttachmentVal.uid) {
        activity.releaseDownload(id);
      }
    }
    function getTypeValue(type) {
      return buttonConfig.value.find(item => item.type === type) || {};
    }
    return {
      paramsConfig,
      tableHeader,
      searchParams,
      handleClick,
      buttonConfig,
      electronicBookManage
    };
  }
});
</script>
<style lang="scss" scoped></style>
