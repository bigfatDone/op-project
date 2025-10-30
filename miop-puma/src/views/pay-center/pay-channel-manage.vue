<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="5">
            <el-form-item label="渠道类型">
              <el-select v-model="params.channelType" class="w-full">
                <el-option v-for="item in channelTypeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="商户号">
              <el-input v-model="params.merchantId"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="应用编码">
              <el-input v-model="params.appCode"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="子应用编码">
              <el-input v-model="params.subAppCode"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="渠道状态">
              <el-select v-model="params.status" class="w-full">
                <el-option v-for="item in channelStatus" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2" class="text-right">
            <el-button plain type="primary" @click="search" class="mr-2">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #control>
        <div class="text-right mr-2">
          <el-button type="primary" @click="add">新增</el-button>
        </div>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading">
      <OpColumn
        v-for="column in tableHeader"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
      <OpColumn label="操作" fixed="right" :width="140">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="bind(scope.row)">关联</el-button>
            <el-button type="text" @click="edit(scope.row)">修改</el-button>
            <el-popconfirm :title="`确定删除吗？`" @confirm="handleDelete(scope.row)">
              <el-button slot="reference" type="text" class="ml-3">删除</el-button>
            </el-popconfirm>
          </div>
        </template>
      </OpColumn>
    </OpTable>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next,jumper"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import payCenterApi from '@/api/payCneter'
import { channelTypeList, channelStatus } from './components/config'
import handleSearchSetup from '@/setup/views/handleSearch'
import AddPayChannel from './components/AddPayChannel'
import BindChannel from './components/BindChannel'
import { getLabelInOptions } from '@/helper/tool'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    const tableHeader = [
      { name: '应用编码', key: 'appCode', width: 100 },
      { name: '子应用编码', key: 'subAppCode', width: 120 },
      {
        name: '渠道类型',
        key: 'channelType',
        template: (h, props) => {
          const value = getLabelInOptions(props.row.channelType, channelTypeList)
          return value
        },
      },
      { name: '支付渠道商户ID', key: 'merchantId' },
      { name: '支付渠道子商户号', key: 'subMchid' },
      { name: '经销商id', key: 'orgId' },
      { name: '品牌', key: 'brandCode' },
      { name: '品类', key: 'categoryCode' },
      {
        name: '渠道状态',
        key: 'status',
        width: 100,
        template: (h, props) => {
          const value = getLabelInOptions(props.row.status, channelStatus)
          return value
        },
      },

      { name: '订单有效时长(秒)', key: 'validTimes', width: 150 },
    ]
    const searchSetup = handleSearchSetup(
      {
        channelType: '',
        appCode: '',
        subAppCode: '',
        status: '',
      },
      payCenterApi.getPayChannelList
    )
    searchSetup.search()
    return {
      tableHeader,
      channelStatus,
      channelTypeList,
      ...searchSetup,
    }
  },
  methods: {
    handleDelete(row) {
      payCenterApi.deletePayChannel([row.id]).then(() => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    add() {
      AddPayChannel({
        title: '新增渠道',
      }).then((form) => {
        payCenterApi.addPayChannel(form).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    bind(row) {
      BindChannel().then((form) => {
        const params = {
          channelId: row.id,
          ...form,
        }
        payCenterApi.bindPayChannel(params).then(() => {
          this.$message.success('关联成功')
        })
      })
    },
    edit(row) {
      AddPayChannel({
        title: '修改渠道',
        data: row,
      }).then((form) => {
        payCenterApi.modifyPayChannel(form).then(() => {
          this.$message.success('修改成功')
          this.pageFind()
        })
      })
    },
  },
}
</script>
