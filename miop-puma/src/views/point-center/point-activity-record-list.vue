<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="3">
            <el-form-item label="应用编码">
              <el-input v-model="params.appCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="活动类型">
              <el-select v-model="params.activityType" clearable class="w-full">
                <el-option v-for="item in activityTypeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="商品类型">
              <el-select v-model="params.activityCommodityType" clearable class="w-full">
                <el-option
                  v-for="item in activityCommodityTypeList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="商品名称">
              <el-input v-model="params.activityCommodityName" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="活动id">
              <el-input v-model="params.activityId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="活动归属">
              <el-input v-model="params.activityBelong" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="手机号">
              <el-input v-model="params.userPhone" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="领取状态">
              <el-select v-model="params.status">
                <el-option label="已领取" value="1"></el-option>
                <el-option label="未领取" value="0"> </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #topControl> </template>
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
import { activityCommodityTypeList, activityTypeList } from './components/config'
import pointCenterApi from '@/api/pointCenter'
import { getLabelInOptions } from '@/helper/tool'
import ActivityDetail from '@/views/point-center/components/ActivityDetail'
import AddActivity from '@/views/point-center/components/AddActivity'
import pointCenter from '@/api/pointCenter'

export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      activityTypeList: activityTypeList,
      activityCommodityTypeList: activityCommodityTypeList,
      params: {
        pageNo: 1,
        pageSize: 20,
        type: '',
        appCode: '',
        userId: '',
        eventCode: '',
        pointsAccountId: '',
      },
      url: 'https://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg',
      srcList: [
        'https://fuss10.elemecdn.com/8/27/f01c15bb73e1ef3793e64e6b7bbccjpeg.jpeg',
        'https://fuss10.elemecdn.com/1/8e/aeffeb4de74e2fde4bd74fc7b4486jpeg.jpeg',
      ],
      img3: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/CMS/Public/787733528942563328.png',
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', key: '', width: 50, type: 'index' },
        { name: '活动ID', key: 'activityId' },
        { name: '应用编码', key: 'appCode', width: 80 },
        { name: '子应用编码', key: 'subAppCode', width: 100 },
        { name: '活动名称', key: 'activityName', width: 180 },
        { name: '活动编码', key: 'activityCode', width: 180 },
        { name: '活动归属', key: 'activityBelong', width: 180 },
        {
          name: '活动类型',
          key: 'activityType',
          width: 80,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.activityType, activityTypeList)
            return h('span', value)
          },
        },
        { name: '用户名称', key: 'userName', width: 100 },
        { name: '用户手机号码', key: 'userPhone', width: 100 },
        { name: '用户id', key: 'userId', width: 100 },
        { name: '商品名称', key: 'activityCommodityName', width: 100 },
        {
          name: '商品类型',
          key: 'activityCommodityType',
          width: 100,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.activityCommodityType, activityCommodityTypeList)
            return h('span', value)
          },
        },
        {
          name: '图片',
          key: 'img',
          width: 80,
          height: 80,
          template: (h, props) => {
            if (process.env.VUE_APP_ENV === 'pro') {
              return (
                <el-image
                  style="width: 80px; height: 80px"
                  src={'https://opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com/' + props.row.img}
                ></el-image>
              )
            } else {
              return (
                <el-image
                  style="width: 80px; height: 80px"
                  src={'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/' + props.row.img}
                ></el-image>
              )
            }
          },
        },
        { name: '消耗积分', key: 'consumePoints', width: 120 },
        { name: '收货人', key: 'consigneeName', width: 120 },
        { name: '收货人电话', key: 'consigneePhone', width: 120 },
        { name: '收货人地址', key: 'consigneeAddress', width: 120 },
        { name: '创建时间', key: 'createDt', width: 150, type: 'date' },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    enabled(id) {
      pointCenterApi.enabledActivity(id).then((response) => {
        this.$message({
          message: '启用成功',
          type: 'success',
          onClose: this.search(),
        })
      })
    },
    forbbiden(id) {
      pointCenterApi.forbiddenActivity(id).then((response) => {
        this.$message({
          message: '禁用成功',
          type: 'success',
          onClose: this.search(),
        })
      })
    },

    pageFind() {
      this.loading = true
      pointCenterApi
        .getPointActivityrRecordList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = Number(res.total)
        })
        .catch(() => {
          this.loading = false
        })
    },
    // 处理翻页
    handleCurrentChange(val) {
      this.params.pageNo = val
      this.pageFind()
    },
    // 单页数量控制
    handleSizeChange(val) {
      this.params.pageNo = 1
      this.params.pageSize = val
      this.pageFind()
    },
    search() {
      this.params.pageNo = 1
      this.pageFind()
    },
    viewDetail(rows) {
      console.log(rows)
      ActivityDetail({
        title: '活动详情',
        id: rows.id,
      })
    },
    addActivity(rows) {
      console.log(rows)
      AddActivity({
        title: '添加活动',
      })
    },
    getPointActivityDetail(id) {
      console.log(this.id)
      pointCenter.getPointActivityDetail(id).then((response) => {
        AddActivity({
          title: '修改活动',
          activity: response,
        })
      })
    },
    editActivity(rows) {
      console.log(rows)
      this.getPointActivityDetail(rows.id)
    },
  },
}
</script>
