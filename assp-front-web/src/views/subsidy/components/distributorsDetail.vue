<template>
  <div v-loading="loading">
    <el-row :gutter="10" style="margin-bottom: 10px;">
      <el-col :span="4">
        <el-select
          v-model="searchParams.classifyCode"
          placeholder="请选择事业部"
          :clearable="classifyLists.length > 1"
        >
          <el-option
            v-for="item in classifyLists"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="4" v-if="!isEmbed">
        <el-input
          v-model="searchParams.orgKeyword"
          clearable
          placeholder="请输入商场编码/商场名称"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-input
          v-model="searchParams.distributorKeyword"
          clearable
          placeholder="请输入分销商号码/分销商名称"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-select
          v-model="searchParams.status"
          placeholder="全部"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in statusList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="8">
        <el-button type="primary" @click="search(true)" icon="el-icon-search"
          >搜索</el-button
        >
      </el-col>
    </el-row>
    <div>
      <template>
        <op-table :data="tableData" table-id="distributorsDetail" route-name-id>
          <op-column
            v-for="column in tableHeader"
            :key="column.prop"
            :type="column.type"
            :width="column.width"
            :label="column.label"
            :template="column.template"
            :tooltip-template="column.tooltipTemplate"
            :prop="column.prop"
            :fixed="column.fixed"
            :show-tooltip="column.showTooltip"
          >
          </op-column>
        </op-table>
      </template>

      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted, getCurrentInstance } from "vue-demi";
import { Message, MessageBox } from "element-ui";
import { useRoute } from "@/hooks/useVueApi";
import flowCenter from "@/api/flowCenter";
import useUserInfo from "@/hooks/useUserInfo";
import { classifySort } from "@/helper/constant";
import subsidyMixin from "../subsidyMixin";

export default defineComponent({
  mixins: [subsidyMixin],
  props: {
    activityId: {
      type: String,
      default: ""
    },
    isEmbed: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const route = useRoute();
    const { orgNo } = useUserInfo();
    const statusList = ref([
      { label: "全部", value: "" },
      { label: "审核通过", value: "END" },
      { label: "审核不通过", value: "STOP" },
      { label: "待审核", value: "APPLYING" }
    ]);
    const vm = getCurrentInstance();
    const classifyLists = ref([]);
    // 搜索参数
    const searchParams = ref({
      classifyCode: "",
      orgKeyword: "",
      distributorKeyword: "",
      status: ""
    });

    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });
    const loading = ref(false);
    const tableData = ref([]);
    const tableHeader = ref([
      {
        label: "活动名称",
        prop: "dyfo_cddls_info.activity_title",
        width: "200"
      },
      {
        label: "商场编码",
        prop: "dyfo_cddls_info.org_no",
        width: "150"
      },
      {
        label: "商场名称",
        prop: "dyfo_cddls_info.org_name",
        width: "150"
      },
      {
        label: "状态",
        prop: "status",
        width: "150",
        template: (h, props) => {
          let peek = statusList.value.find(i => i.value === props.row.status);
          if (peek) {
            return h("span", {
              style: {
                  color:
                    peek.value === "END"
                      ? "#67C23A"
                      : peek.value === "STOP"
                      ? "#999999"
                      : "#333333"
              }
              },
              peek.label
            );
          } else {
            return "";
          }
        }
      },
      {
        label: "客户姓名",
        prop: "dyfo_cddls_info.customer_name",
        width: "150"
      },
      {
        label: "客户电话",
        prop: "dyfo_cddls_info.customer_phone",
        width: "150"
      },
      {
        label: "安装时间",
        prop: "dyfo_cddls_info.install_time",
        width: "150"
      },
      {
        label: "客户所在地区",
        prop: "dyfo_cddls_info.customer_area",
        width: "150"
      },
      {
        label: "客户详细地址",
        prop: "dyfo_cddls_info.customer_addr",
        width: "150"
      },
      {
        label: "产品类别",
        prop: "dyfo_cddls_info.product_type",
        width: "150"
      },
      {
        label: "产品型号",
        prop: "dyfo_cddls_info.product_mode",
        width: "150"
      },
      {
        label: "分销商号码",
        prop: "dyfo_cddls_info.distributor_phone",
        width: "150"
      },
      {
        label: "分销商名称",
        prop: "dyfo_cddls_info.distributor_name",
        width: "150"
      },
      {
        label: "提交时间",
        prop: "dyfo_cddls_info.submit_time",
        width: "150"
      }
    ]);

    // 搜索
    async function search(status) {
      if (status) pageParams.value.pageNo = 1;
      let params = {
        processInstanceParam: {
          modelKey: { value: ["CDDLSKHTZBLC"], queryType: "IN" }
        },
        formTableParam: [],
        pageSize: pageParams.value.pageSize,
        pageNo: pageParams.value.pageNo
      };
      if (searchParams.value.status) {
        params.processInstanceParam.status = {
          value: [searchParams.value.status],
          queryType: "IN"
        };
      } else {
        params.processInstanceParam.status = {
          value: ["APPLYING", "STOP", "END"],
          queryType: "IN"
        };
      }

      if (props.activityId) {
        params.formTableParam = [
          {
            formTableName: "dyfo_cddls_info",
            selectFieldList: [
              {
                fieldName: "activity_id",
                value: [props.activityId],
                queryType: "IN"
              }
            ]
          }
        ];
      }
      if (searchParams.value.distributorKeyword) {
        params.formTableParam.push({
          formTableName: "dyfo_cddls_info",
          selectFieldList: [
            {
              selectFieldList: [
                {
                  fieldName: "distributor_phone",
                  value: [searchParams.value.distributorKeyword],
                  queryType: "LIKE"
                },
                {
                  fieldName: "distributor_name",
                  value: [searchParams.value.distributorKeyword],
                  queryType: "LIKE"
                }
              ],
              queryType: "OR"
            }
          ]
        });
      }
      if (searchParams.value.classifyCode) {
        params.formTableParam.push({
          formTableName: "dyfo_cddls_info",
          selectFieldList: [
            { 
              fieldName: "classify_code",
              value: [searchParams.value.classifyCode],
              queryType: "IN"
            }
          ]
        });
      }
      if (searchParams.value.orgKeyword) {
        params.formTableParam.push({
          formTableName: "dyfo_cddls_info",
          selectFieldList: [
            {
              selectFieldList: [
                {
                  fieldName: "org_name",
                  value: [searchParams.value.orgKeyword],
                  queryType: "LIKE"
                },
                {
                  fieldName: "org_no",
                  value: [searchParams.value.orgKeyword],
                  queryType: "LIKE"
                }
              ],
              queryType: "OR"
            }
          ]
        });
      }
      loading.value = true;
      const res = await flowCenter.getFlowInstListByEs(params);
      loading.value = false;
      if (res.status) {
        tableData.value = res.data.records;
        pageParams.value.total = res.data.total;
      }
    }
    // 获取维护关系
    async function maintainRelationship(type) {
      var _this = vm.proxy;
      let res = await _this.$store.dispatch(
        "subsidyMarketing/shopFlowSelectListJson",
        {}
      );
      if (res.status === 200) {
        let classifyList = [];
        if (!type) {
          _this.relationshipLists = res.data.value;
          classifyList = res.data.value.map(item => {
            return {
              value: item.businessOnlineId,
              label: _this.transLateClassify(item)
            };
          });
          classifyList = reduceFn(classifyList);
          classifyList = classifyList.sort((a, b) => {
            let aIndex = classifySort.findIndex(x => x === a.value);
            let bIndex = classifySort.findIndex(x => x === b.value);
            aIndex = aIndex > -1 ? aIndex : 100;
            bIndex = bIndex > -1 ? bIndex : 100;
            return aIndex - bIndex;
          });

          classifyLists.value = classifyList.filter(item => item.value !== "OP-WY0");
        }
        // 按事业部过滤数据权限
        const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
        let allBelongClassify = userInfo.allBelongClassify;
        if (
          !userInfo.authorities.some(
            val =>
              val.authority === "asspAdmin" ||
              val.authority === "asspSysAdmin" ||
              val.authority === "asspGroupAdmin"
          )
        ) {
          // 将欧伯尼事业部转化成木门
          if (allBelongClassify.indexOf("OP-MM0") < 0) {
            let index = allBelongClassify.findIndex(x => x === "OP-OBN0");
            if (index > -1) {
              allBelongClassify.splice(index, 1, "OP-MM0");
            }
          }
          let allClassifyLists = classifyLists.value;
          let belonClassify = [];
          allBelongClassify.forEach(item => {
            belonClassify = [
              ...allClassifyLists.filter(val => val.value === item)
            ].concat(belonClassify);
          });
          classifyLists.value = belonClassify.filter(item => item.value !== "OP-WY0");
        }
        if (classifyLists.value.length === 1) {
          searchParams.value.classifyCode = classifyLists.value[0].value;
        }
      }
      // 数组对象去重
      function reduceFn(params) {
        var result = [];
        var obj = {};
        for (var i = 0; i < params.length; i++) {
          if (!obj[params[i].value]) {
            result.push(params[i]);
            obj[params[i].value] = true;
          }
        }
        return result;
      }
    }

    onMounted(async () => {
      if (props.isEmbed) searchParams.value.orgKeyword = orgNo.value;
      await maintainRelationship();
      search();
    });
    return {
      loading,
      searchParams,
      pageParams,
      statusList,
      tableHeader,
      tableData,
      classifyLists,

      search
    };
  }
});
</script>
