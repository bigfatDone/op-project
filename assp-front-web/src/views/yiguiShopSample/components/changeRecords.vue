<template>
  <div class="change-records">
    <el-button
      type="primary"
      @click="addChange"
      class="addChange"
      v-if="!disabled"
      >新增整改</el-button
    >
    <op-table :data="changeRecordTableData" :loading="loading">
      <op-column type="index" label="序号" width="80"> </op-column>
      <op-column
        v-for="item in changeRecordAttr"
        :key="item.prop"
        :label="item.label"
        :prop="item.prop"
        :width="item.width"
      >
      </op-column>
      <op-column v-if="!disabled" fixed="right" label="操作" :width="150">
        <template slot-scope="scope">
          <el-button
            type="text"
            @click="handleChangeInfo(scope.row, 'edit')"
            v-if="!scope.row.edit === true && scope.row.add !== true"
            >编辑</el-button
          >
          <el-button
            type="text"
            v-if="scope.row.add !== true"
            @click="delChange(scope.row, scope.$index)"
            >删除</el-button
          >
        </template>
      </op-column>
    </op-table>
  </div>
</template>
<script>
import { defineComponent, ref } from "vue-demi";
import yiguiShopSample from "@/api/yiguiShopSample.js";
import changeDialog from "./changeDialog/index.js";

import { Message, MessageBox } from "element-ui";

export default defineComponent({
  name: "change-records",
  props: {
    shopId: String,
    disabled: Boolean,
    isMtds: Boolean
  },
  setup(props) {
    const loading = ref(false);
    const changeRecordAttr = [
      {
        label: "目标整改期限",
        prop: "rectificationPeriodDesc",
        width: 160
      },
      {
        label: "整改类型",
        prop: "changeType",
        width: 120
      },
      {
        label: "整改模式",
        prop: "changeMode",
        width: 120
      },
      {
        label: "整改年月",
        prop: "changeYear",
        width: 120
      },
      {
        label: "店面楼层数",
        prop: "floorNum",
        width: 120
      },
      {
        label: "总面积㎡",
        prop: "totalArea",
        width: 120
      },
      {
        label: "一楼面积㎡",
        prop: "oneArea",
        type: "assp",
        width: 120
      },
      {
        label: "二楼面积㎡",
        prop: "twoArea",
        width: 120
      },
      {
        label: "三楼及以上面积㎡",
        prop: "moreArea",
        type: "assp",
        width: 120
      },
      {
        label: "衣柜总面积㎡",
        prop: "wardrobeArea",
        type: "assp",
        width: 120
      },
      {
        label: "橱柜营业面积㎡",
        prop: "cupboardArea",
        type: "assp",
        width: 120
      },
      {
        label: "木门营业面积㎡",
        prop: "doorsArea",
        type: "assp",
        width: 120
      },
      {
        label: "家配专区面积㎡",
        prop: "homeAccessoryArea",
        type: "assp",
        width: 120
      },
      {
        label: "局部扩店面积㎡",
        prop: "partArea",
        type: "assp",
        width: 120
      }
    ];
    const changeRecordTableData = ref([]);

    // 获取整改记录
    const getChangeRecord = () => {
      loading.value = true;
      yiguiShopSample
        .listByCon({ shopId: props.shopId })
        .then(res => {
          if (res.status === 200 && res.data.data) {
            changeRecordTableData.value = res.data.data;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    // 添加整改记录
    const addChange = () => {
      const params = {
        shopId: props.shopId
      };
      yiguiShopSample.isCreatChange(params).then(res => {
        if (res.status === 200 && res.data.data) {
          changeDialog({
            type: "add",
            disabled: props.disabled,
            isMtds: props.isMtds,
            shopId: props.shopId
          }).then(form => {
            console.log(form);
            getChangeRecord();
          });
        } else {
          Message.warning("请先完善店面信息！");
        }
      });
    };

    // 编辑整改记录
    const handleChangeInfo = row => {
      changeDialog({
        type: "edit",
        defaultData: row,
        disabled: props.disabled,
        isMtds: props.isMtds,
        shopId: props.shopId
      }).then(form => {
        console.log(form);
        getChangeRecord();
      });
    };

    // 删除整改记录
    const delChange = row => {
      let text = "";
      const currentNewTypeList = changeRecordTableData.value.filter(
        x => x.changeType === "新开店面" || x.changeType === "全新装修"
      );
      const currentNewTypeCount = currentNewTypeList.length;
      const sortByReformDate = changeRecordTableData.value.sort((a, b) => {
        return (
          new Date(b.changeDate).valueOf() - new Date(a.changeDate).valueOf()
        );
      });
      const firstReform = sortByReformDate[0];
      if (row.changeType === "新开店面" || row.changeType === "全新装修") {
        // 这里存在2个情况
        if (currentNewTypeCount === 1) {
          // 1、删除后没有新开店面或全新装修记录
          text = `删除后，该行记录不能恢复；
                由于当前店面无新开店面/全新装修整改记录，将清空当前店面的面积值；
                是否确认删除？`;
        } else if (currentNewTypeCount > 1 && firstReform.id === row.id) {
          // 2、删除后依然有新开店面和全新装修记录，且删除的项是最新创建和最近的整改日期
          const secondReform = sortByReformDate[1];
          text = `删除后，该行记录不能恢复；将取最新一条记录：整改类型=${secondReform.changeType}、整改年月=${secondReform.changeYear}去更新店面面积，是否确认删除？`;
        } else {
          text = "删除后，该行记录不能恢复，是否确认删除?";
        }
      } else {
        text = "删除后，该行记录不能恢复，是否确认删除?";
      }
      MessageBox.confirm(text, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        yiguiShopSample.changeRemove(row.id).then(res => {
          if (res.status === 200 && res.data.status) {
            Message.success(res.data.message);
            getChangeRecord();
          }
        });
      });
    };

    getChangeRecord();
    return {
      changeRecordTableData,
      changeRecordAttr,
      loading,

      getChangeRecord,
      addChange,
      handleChangeInfo,
      delChange
    };
  }
});
</script>
<style lang="scss" scoped>
.asspAttr {
  background: #fdebd3;
}
</style>
