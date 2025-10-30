<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="60%"
    height="80%"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="mainContent">
      <el-descriptions title="活动详情" border>
        <el-descriptions-item label="活动名称">{{ activity.name }}</el-descriptions-item>
        <el-descriptions-item label="活动类型">
          <el-tag size="small">{{ this.activity.typeDesc }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="活动编码">
          <el-tag size="small">{{ this.activity.activityCode }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="活动归属">
          <el-tag size="small">{{ this.activity.activityBelong }}</el-tag>
        </el-descriptions-item>

        <el-descriptions-item label="活动时间"
          >{{ activity.startTime | dateFormat }} 至 {{ activity.endTime | dateFormat }}</el-descriptions-item
        >
        <el-descriptions-item label="单次消耗积分">{{ activity.points }}</el-descriptions-item>
        <el-descriptions-item label="活动描述">{{ activity.description }}</el-descriptions-item>
      </el-descriptions>
      <div style="margin-top: 10px" v-if="activity.type == 'LOTTERY'">
        <el-descriptions title="抽奖规则" border>
          <el-descriptions-item label="抽奖方式">{{ activity.ruleParamObject.lotteryWay =='STOCK'?'根据库存量':'根据固定概率' }}</el-descriptions-item>
          <el-descriptions-item v-if="activity.ruleParamObject.lotteryChanceWay == 'POINTS'" label="抽奖次数限制">{{ getTimesLimit(activity.ruleParamObject.limitCount,activity.ruleParamObject.limitPeriod) }}</el-descriptions-item>
          <el-descriptions-item v-if="activity.ruleParamObject.lotteryChanceWay == 'BUSINESS'" label="获取抽奖机会次数限制">{{ getTimesLimit(activity.ruleParamObject.businessAcquireLimitCount,activity.ruleParamObject.businessAcquireLimitPeriod) }}</el-descriptions-item>
          <el-descriptions-item label="奖品类型中奖次数限制">{{ getCommodityTypeLimitsDesc() }}</el-descriptions-item>
          <el-descriptions-item label="中奖次数限制">{{ getTimesLimit(activity.ruleParamObject.winLimitCount,activity.ruleParamObject.winLimitPeriod) }}</el-descriptions-item>

        </el-descriptions>
      </div>


      <div style="font-size: 16px; font-weight: bold; margin-top: 15px; margin-bottom: 15px">奖品设置</div>

      <div v-if="activity.pointsActivitySessions === null">
        <el-button type="primary" class="mb-4" @click="addCommodity(item)">添加商品</el-button>
        <el-button type="primary" class="mb-4" @click="syncCMSCommodity(this.activity.id)">同步CMS奖品信息</el-button>


        <el-table :data="activity.pointsActivityCommoditys" border style="width: 100%">
          <el-table-column fixed prop="activityCommodityName" label="商品名称"> </el-table-column>
          <el-table-column fixed prop="type" label="商品类型" width="150">
            <template slot-scope="scope">
              {{  commodityTypeEnum[scope.row.type] }}
            </template>
          </el-table-column>
          <el-table-column fixed prop="quantity" label="商品库存总数" width="150"> </el-table-column>
          <el-table-column fixed prop="remainQuantity" label="商品剩余库存" width="150"> </el-table-column>
          <el-table-column fixed prop="sort" label="排序" width="150"> </el-table-column>

          <el-table-column fixed prop="consolationPrize" label="是否是安慰奖" width="150">
            <template slot-scope="scope">
              {{ scope.row.consolationPrize ? '是' : '否' }}
            </template>
          </el-table-column>
          <el-table-column fixed prop="status" label="状态" width="100">
            <template slot-scope="scope">
              {{ scope.row.status == 'UP' ? '已上架' : '已下架' }}
            </template>
          </el-table-column>
          <el-table-column fixed label="操作" width="250">
            <template slot-scope="scope">
<!--              <el-button @click="showAddCommodity(scope.row)" type="text" size="small">查看</el-button>-->
              <el-button v-if="scope.row.status =='UP'" @click="updateStatus(scope.row.id,'DOWN')" type="text" size="small">下架</el-button>
              <el-button v-if="scope.row.status =='DOWN'" @click="updateStatus(scope.row.id,'UP')" type="text" size="small">上架</el-button>
              <el-button @click="editCommodity(scope.row)" type="text" size="small">编辑</el-button>
              <el-button @click="setConsolationPrize(scope.row)" type="text" size="small">设置为安慰奖</el-button>
              <el-button @click="addQuantity(scope.row)" type="text" size="small">增加库存</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <el-tabs @tab-click="handleClick" label="奖品设置">
        <el-tab-pane
          :key="index"
          v-for="(item, index) in activity.pointsActivitySessions"
          :label="item.startTime | dateFormat"
        >
          <el-button type="primary" class="mb-4" @click="addCommodity(item)">添加商品</el-button>
          <el-button type="primary" class="mb-4" @click="syncCMSCommodity(activity.id)">同步CMS奖品信息</el-button>


          <el-table :data="item.pointsActivityCommoditys" border style="width: 100%">
            <el-table-column fixed prop="activityCommodityName" label="商品名称"> </el-table-column>
            <el-table-column fixed prop="type" label="商品类型" width="150">
              <template slot-scope="scope">
                {{  commodityTypeEnum[scope.row.type] }}
              </template>
            </el-table-column>
            <el-table-column fixed prop="quantity" label="商品库存总数" width="150"> </el-table-column>
            <el-table-column fixed prop="remainQuantity" label="商品剩余库存" width="150"> </el-table-column>
            <el-table-column fixed prop="sort" label="排序" width="150"> </el-table-column>
            <el-table-column fixed prop="consolationPrize" label="是否是安慰奖" width="150">
              <template slot-scope="scope">
                {{ scope.row.consolationPrize ? '是' : '否' }}
              </template>
            </el-table-column>
            <el-table-column fixed prop="status" label="状态" width="100">
              <template slot-scope="scope">
                {{ scope.row.status == 'UP' ? '已上架' : '已下架' }}
              </template>
            </el-table-column>
            <el-table-column fixed label="操作" width="250">
              <template slot-scope="scope">
                <el-button v-if="scope.row.status =='UP'" @click="updateStatus(scope.row.id,'DOWN')" type="text" size="small">下架</el-button>
                <el-button v-if="scope.row.status =='DOWN'" @click="updateStatus(scope.row.id,'UP')" type="text" size="small">上架</el-button>
                <el-button @click="editCommodity(scope.row)" type="text" size="small">编辑</el-button>
                <el-button @click="setConsolationPrize(scope.row)" type="text" size="small">设置为安慰奖</el-button>
                <el-button @click="addQuantity(scope.row)" type="text" size="small">增加库存</el-button>
              </template>
            </el-table-column>
          </el-table>
          <!--          <el-row :gutter="20">-->
          <!--            <el-col :span="3" v-for="(item2, index) in item.pointsActivityCommoditys" :key="index">-->
          <!--              <div class="activityCommodity">-->
          <!--                <div class="demo-image__preview">-->
          <!--                  <el-image style="width: 100px; height: 100px" :src="item2.img"> </el-image>-->
          <!--                </div>-->
          <!--                <div>{{ item2.activityCommodityName }}</div>-->
          <!--                <div>中奖概率：{{ item2.prob * 100 }}%</div>-->
          <!--              </div>-->
          <!--            </el-col>-->
          <!--            <el-col :span="3">-->
          <!--              <div style="line-height: 141px">-->
          <!--                <el-button type="primary" @click="showAddCommodity(item)">添加商品</el-button>-->
          <!--              </div>-->
          <!--            </el-col>-->
          <!--          </el-row>-->
        </el-tab-pane>
      </el-tabs>
    </div>
    <el-dialog :title="dtitle" append-to-body width="50%" height="80%" :visible.sync="addCommodityVisible">
      <el-form ref="form" :model="form" label-width="100px">
        <el-form-item label="商品类型">
          <el-select v-model="form.type" :disabled="formdisabled" placeholder="请选择商品类型">
            <el-option label="实物商品" value="PHYSICAL"></el-option>
            <el-option label="积分" value="POINTS"></el-option>
            <el-option label="优惠卷" value="COUPON"></el-option>
            <el-option label="积分商城优惠卷" value="POINTS_MALL_COUPON"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="商品名称">
          <el-input v-model="form.activityCommodityName" :disabled="formdisabled"></el-input>
        </el-form-item>
        <el-form-item label="商品数量">
          <el-input v-model="form.quantity" type="number" style="width: 150px" :disabled="formdisabled"></el-input>
        </el-form-item>
        <el-form-item label="积分数" v-if="this.form.type === 'POINTS'">
          <el-input-number
            v-model="form.points"
            :min="0"
            style="width: 150px"
            :disabled="formdisabled"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="中奖概率">
          <el-input-number :min="0" v-model="form.prob" style="width: 150px" :disabled="formdisabled"></el-input-number
          >%
        </el-form-item>

        <el-form-item label="商品描述">
          <el-input v-model="form.description" :disabled="formdisabled"></el-input>
        </el-form-item>

        <el-form-item label="商品图片">
          <el-input v-model="form.img" :disabled="formdisabled"></el-input>
          <!--          <el-upload-->
          <!--            class="avatar-uploader"-->
          <!--            :action="uploadImgUrl"-->
          <!--            :show-file-list="false"-->
          <!--            :on-success="handleAvatarSuccess"-->
          <!--            :before-upload="beforeAvatarUpload">-->
          <!--            <img v-if="imageUrl" :src="imageUrl" class="avatar">-->
          <!--            <i v-else class="el-icon-plus avatar-uploader-icon"></i>-->
          <!--          </el-upload>-->
        </el-form-item>
        <el-form-item label="排序">
          <el-input :disabled="formdisabled" v-model="form.sort"></el-input>
        </el-form-item>
        <el-form-item label="商品详情类型">
          <el-radio-group :disabled="formdisabled" v-model="form.detailType" @change="agreeChange">
            <el-radio label="LONG_IMAGE" value="LONG_IMAGE">长图</el-radio>
            <el-radio label="CMS_ARTICLE" value="CMS_ARTICLE">CMS文章</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="商品详情">
          <el-input type="textarea" :disabled="formdisabled" v-model="form.detail"></el-input>
        </el-form-item>
        <el-form-item label="中奖商品数据">
          <el-input :disabled="formdisabled" v-model="form.winData"></el-input>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" v-if="formstatus === 'edit'" @click="onEdit(false)">保存</el-button>
          <el-button type="primary" v-if="formstatus === 'add'" @click="onSubmit(false)">立即添加</el-button>
          <el-button type="primary" v-if="formstatus === 'add' && activitySession != null" @click="onSubmit(true)"
            >添加到所有场次</el-button
          >
          <el-button @click="onCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </el-dialog>
</template>
<script>
import pointCenter from '@/api/pointCenter'

import { getLabelInOptions, uuid } from '@/helper/tool'
import { activityTypeList } from '@/views/point-center/components/config'
import OSS from 'ali-oss/lib/browser'
import CURRENT_ENV_PATH from '@/services/baseUrl'
export default {
  components: {},
  props: {
    title: {
      type: String,
      default: '',
    },
    id: {
      type: String,
      default: '',
    },
  },
  created() {
    this.getPointActivityDetail()
  },
  data() {
    return {
      uploadImgUrl: CURRENT_ENV_PATH.apigateway + '/anonymous/pointsActivity/uploadImg',
      activityTypeList: activityTypeList,
      imageUrl: null,

      form: {
        id: null,
        activityCommodityName: '',
        type: '',
        quantity: '',
        img: '',
        points: null,
        detail: '',
        prob: null,
        lotteryWay: null,
        description: null,
        detailType: null,
        sort: null,
      },
      dtitle: '',
      activitySession: null,
      activitySessionId: null,
      formdisabled: '',
      quantitydisabled: '',
      formstatus: '',
      fileList: [],
      addCommodityVisible: false,
      activity: {},
      dialogVisible: true,
      dialogVisible2: false,
      dialogImageUrl: '',
      limitPeriodEnum:{
        'DAY':'天',
        'YEAR':'年',
        'MONTH':'月',
        'WEEK':'周',
        'LIFE':''
      },
      commodityTypeEnum:{
        'PHYSICAL':'实物商品',
        'POINTS':'积分',
        'COUPON':'优惠卷',
        'POINTS_MALL_COUPON':'积分商城优惠卷',
      }
    }
  },
  methods: {
    getCommodityTypeDesc(type){
      return this.commodityTypeEnum[type]
    },
    getCommodityTypeLimitsDesc(){
      console.log("commodityTypeLimit",this.activity.ruleParamObject.commodityTypeLimit)
      if (this.activity.ruleParamObject.commodityTypeLimit == null ||this.activity.ruleParamObject.commodityTypeLimit.limitCount == null) {
        return '无限制'
      }
      let desc = ''
      for (let type of this.activity.ruleParamObject.commodityTypeLimit.types) {
        desc = desc+' ['+this.commodityTypeEnum[type]+']'
      }
      desc = desc+' 类型的奖品只允许中奖'+this.activity.ruleParamObject.commodityTypeLimit.limitCount+'次'

      if(!this.activity.ruleParamObject.commodityTypeLimit.limitPeriod=='LIFE'){
        return desc+'/'+this.limitPeriodEnum[this.activity.ruleParamObject.commodityTypeLimit.limitPeriod]
      }else {
        return desc
      }

    },


    getTimesLimit(limitCount ,limitPeriod){
      if(limitCount==null){
        return '无限制'
      }
      if(limitPeriod=='LIFE'){
        return limitCount+'次';
      }

      return limitCount+'次/'+this.limitPeriodEnum[limitPeriod]
    },
    agreeChange: function (val) {
      console.log(val)
    },
    onSubmit(isForAllSession) {
      console.log(this.form)
      var probb = this.form.prob
      if (probb < 0) {
        this.$message('中奖概率不能为负数')
        return
      }
      if (probb > 100) {
        this.$message('中奖概率不能大于100%')
        return
      }

      this.form.prob = probb / 100
      var params = {}
      params.isforAllSession = isForAllSession
      params.id = this.id
      params.activitySessionId = this.activitySession ? this.activitySession.id : null
      params.pointsActivityCommoditys = []
      params.pointsActivityCommoditys.push(this.form)
      console.log(params)
      pointCenter.addPointActivityCommodity(params).then((response) => {
        this.getPointActivityDetail()
        console.log(response)
        this.$message({
          message: '添加成功',
          type: 'success',
          onClose: this.onCancel(),
        })
      })
    },
    onEdit() {
      console.log(this.form)
      var probb = this.form.prob
      if (probb < 0) {
        this.$message('中奖概率不能为负数')
        return
      }
      if (probb > 100) {
        this.$message('中奖概率不能大于100%')
        return
      }

      this.form.prob = probb / 100
      var params = this.form

      console.log(params)
      pointCenter.updatePointActivityCommodity(params).then((response) => {
        this.getPointActivityDetail()
        console.log(response)
        this.$message({
          message: '修改成功',
          type: 'success',
          onClose: this.onCancel(),
        })
      })
    },
    setConsolationPrize(row) {
      pointCenter.setConsolationPrize(row.id).then((response) => {
        this.getPointActivityDetail()
        console.log(response)
        this.$message({
          message: '设置成功',
          type: 'success',
          onClose: this.onCancel(),
        })
      })
    },
    updateStatus(id,status) {
      pointCenter.updateStatus(id,status).then((response) => {
        this.getPointActivityDetail()
        console.log(response)
        this.$message({
          message: '设置成功',
          type: 'success',
          onClose: this.onCancel(),
        })
      })
    },
    addQuantity(row) {
      this.$prompt('请输入增加的库存数', '增加库存', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /^(0|[1-9][0-9]*|-[1-9][0-9]*)$/,
        inputErrorMessage: '请输入整数',
      })
        .then(({ value }) => {
          let params = {}
          params.id = row.id
          params.quantity = value
          pointCenter.addQuantity(params).then((response) => {
            this.getPointActivityDetail()
            console.log(response)
            this.$message({
              message: '增加成功',
              type: 'success',
              onClose: this.onCancel(),
            })
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '取消输入',
          })
        })
    },

    onCancel() {
      this.addCommodityVisible = false
    },
    async uploadFile(fileRaw) {
      console.log(fileRaw)
      this.fileList.push(fileRaw)
      this.$emit('update:fileList', this.fileList)
    },

    handleAvatarSuccess(res, file) {
      console.log(res)
      this.form.img = res.data
      this.imageUrl = URL.createObjectURL(file.raw)
      console.log(this.imageUrl)
    },
    beforeAvatarUpload(file) {
      const isJPG = file.type === 'image/jpeg'
      const isLt2M = file.size / 1024 / 1024 < 2
      console.log('fff')
      if (!isJPG) {
        this.$message.error('上传头像图片只能是 JPG 格式!')
      }
      if (!isLt2M) {
        this.$message.error('上传头像图片大小不能超过 2MB!')
      }
      return isJPG && isLt2M
    },
    getactivityTypeDesc(value) {
      var desc = getLabelInOptions(activityTypeList, value)
      console.log(desc)
      return desc[0].label
    },
    showAddCommodity(commodity) {
      this.formstatus = 'view'
      this.quantitydisabled = true
      this.formdisabled = true
      this.addCommodityVisible = true
      this.activitySession = commodity.activitySessionId
      this.form = JSON.parse(JSON.stringify(commodity))
      this.form.prob = this.form.prob * 100
      this.dtitle = '商品详情'
    },
    addCommodity(session) {
      this.formstatus = 'add'
      this.quantitydisabled = false
      this.formdisabled = false
      this.addCommodityVisible = true
      this.activitySession = session
      this.dtitle = '添加商品'
      Object.keys(this.form).forEach((key) => (this.form[key] = ''))
    },
    syncCMSCommodity(id){
      console.log(this.id)
      pointCenter.syncCMSCommodity(id).then((response) => {
        console.log(response)
        this.$message({
          message: '同步成功',
          type: 'success',
          onClose: this.getPointActivityDetail(),
        })
      })
    },
    editCommodity(commodity) {
      this.formstatus = 'edit'
      this.quantitydisabled = true

      this.formdisabled = false
      this.addCommodityVisible = true
      this.form = JSON.parse(JSON.stringify(commodity))
      this.form.prob = this.form.prob * 100
      this.dtitle = '修改商品'
    },
    handleClick(tab, event) {
      console.log(tab, event)
    },
    async getPointActivityDetail() {
      console.log(this.id)
     await pointCenter.getPointActivityDetail(this.id).then((response) => {
        console.log(response)
        this.activity = response

        this.activity.typeDesc = getLabelInOptions(this.activity.type, activityTypeList)
      })
    },

    handleRemove(file, fileList) {
      console.log(file, fileList)
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url
      this.dialogVisible2 = true
    },
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
  },
}
</script>
<stype lang="scss" scoped>
.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 120px;
  line-height: 120px;
  text-align: center;
}
.avatar {
  width: 120px;
  height: 120px;
  display: block;
}
</stype>
