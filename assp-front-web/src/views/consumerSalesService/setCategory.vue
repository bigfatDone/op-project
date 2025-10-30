<template>
  <div class="block" v-loading="loading">
    <el-tree
      :data="data"
      node-key="id"
      default-expand-all
      :expand-on-click-node="false"
      :props="{ label: 'name' }"
    >
      <span class="custom-tree-node" slot-scope="{ node, data }">
        <span>{{ node.label }}</span>
        <span>
          <el-button
            type="text"
            size="mini"
            @click="append(node, data)"
            v-if="hasPermission('setCategory-add-button', 'ASSP_CS')"
          >
            添加子栏目
          </el-button>
          <el-button
            type="text"
            size="mini"
            @click="() => edit(data)"
            v-if="hasPermission('setCategory-edit-button', 'ASSP_CS')"
          >
            编辑
          </el-button>
          <el-button type="text" size="mini" @click="() => copyText(data)">
            复制ID
          </el-button>
          <el-button type="text" size="mini" @click="() => remove(data)">
            删除
          </el-button>
        </span>
      </span>
    </el-tree>
    <el-dialog title="" :visible.sync="dialogFormVisible" width="50%">
      <el-form :model="form">
        <el-form-item label="名称" label-width="50px">
          <el-input v-model="form.name" autocomplete="off"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveForm()">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission";

export default defineComponent({
  mixins: [Permission],
  setup() {
    let data = ref([
      {
        id: null,
        name: "客户支持中心客户端",
        children: []
      }
    ]);
    let form = ref({
      name: ""
    });
    let selectItem = ref({});
    let dialogFormVisible = ref(false);
    let handleType = ref("");
    let loading = ref(false);
    const append = (node, item) => {
      handleType.value = "creat";
      selectItem.value = item;
      form.value.name = "";
      dialogFormVisible.value = true;
    };
    const saveForm = () => {
      let params = {};
      let url =
        handleType.value == "creat" ? ["bannerCreate"] : ["bannerUpdate"];
      if (handleType.value === "creat") {
        params = {
          ...form.value,
          parentId: selectItem.value.id
          // label1: 'root'
          // label2: selectItem.value === null ? form.value.name : null
        };
      } else {
        params = {
          ...form.value,
          parentId: selectItem.value.parentId,
          id: selectItem.value.id,
          label1: selectItem.value.label1,
          label2: selectItem.value.label2
        };
      }
      consumerSalesService[url](params)
        .then(res => {
          Message.success("操作成功");
          setTimeout(() => {
            getData();
          }, 500);
        })
        .finally(() => {
          dialogFormVisible.value = false;
        });
    };
    const edit = item => {
      handleType.value = "edit";
      selectItem.value = item;
      dialogFormVisible.value = true;
      form.value.name = selectItem.value.name;
    };
    const getData = () => {
      consumerSalesService
        .bannerList()
        .then(res => {
          if (res.status === 200 && res.data.status) {
            data.value[0].children = res.data.data;
          }
        })
        .finally(() => {});
    };
    const copyText = item => {
      selectItem.value = item;
      const input = document.createElement("input");
      input.setAttribute("value", selectItem.value.id);
      document.body.appendChild(input);
      input.select();
      document.execCommand("Copy");
      document.body.removeChild(input);
      Message.success("复制成功");
    };
    const remove = row => {
      MessageBox.confirm("删除后数据不可恢复，是否确定删除?", "系统提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        loading.value = true;
        consumerSalesService
          .bannerDelete({ id: row.id })
          .then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success("删除成功");
              getData();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };
    getData();
    return {
      data,
      append,
      form,
      dialogFormVisible,
      selectItem,
      saveForm,
      getData,
      edit,
      handleType,
      copyText,
      remove,
      loading
    };
  }
});
</script>

<style lang="scss" scoped>
::v-deep {
  .custom-tree-node {
    border-bottom: 1px solid #ebeef5;
    > span {
      width: 150px;
      display: inline-block;
    }
  }
  .el-tree-node__content {
    height: 50px;
    line-height: 50px;
  }
}
</style>
