<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="70%"
    height="80%"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="mainContent">
      <el-form ref="form" :rules="rules" :model="form" label-width="180px">
        <el-form-item label="应用编码" prop="appCode">
          <el-input v-model="form.appCode" style="width: 150px"></el-input>
        </el-form-item>
        <el-form-item label="子应用编码" prop="subAppCode">
          <el-input v-model="form.subAppCode" style="width: 150px"></el-input>
        </el-form-item>
        <el-form-item label="活动归属" prop="activityBelong">

          <el-input v-model="form.activityBelong" style="width: 150px"></el-input>
        </el-form-item>
        <el-form-item label="活动编码" prop="activityCode">
          <el-input v-model="form.activityCode" style="width: 150px"></el-input>
        </el-form-item>
        <el-form-item label="活动类型" prop="type">
          <el-select v-model="form.type" :disabled="this.isEdit" placeholder="请选择活动类型">
            <el-option label="抽奖活动" value="LOTTERY" selected="true"></el-option>
            <el-option label="助力活动" value="HELP" selected="true"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="活动时间" prop="activityTime">
          <el-date-picker
            v-model="activityTime"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="活动名称" prop="name">
          <el-input v-model="form.name"></el-input>
        </el-form-item>

        <el-form-item label="单次消耗多少积分" prop="points">
          <el-input v-model="form.points" style="width: 150px"></el-input>
        </el-form-item>

        <el-form-item label="活动描述" prop="description">
          <el-input type="textarea" v-model="form.description"></el-input>
        </el-form-item>

        <el-form-item label="活动详情(cmsID)" prop="detail">
          <el-input type="textarea" v-model="form.detail"></el-input>
        </el-form-item>
        <el-form-item label="事件编码" prop="eventCode" v-if="form.type != 'LOTTERY'">
          <el-input v-model="form.eventCode"></el-input>
        </el-form-item>

        <el-form-item label="规则参数" prop="ruleParam" >
          <el-input v-model="form.ruleParam"></el-input>
        </el-form-item>


        <el-form-item label="是否有场次" prop="isSession">
          <el-radio-group v-model="form.isSession" :disabled="isEdit">
            <el-radio :label="true">是</el-radio>
            <el-radio :label="false">否</el-radio>
          </el-radio-group>
        </el-form-item>


        <el-form-item label="场次" prop="desc" v-if="form.isSession">
          <div v-for="(item, index) in list" :key="index">
            {{ index + 1 }}
            <el-date-picker
              :clearable="false"
              v-model="item.data"
              :picker-options="pickerOptionArr[index]"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
            >
            </el-date-picker>
            <!--            <el-date-picker style="width:235px" unlink-panels :clearable="false" :picker-options="pickerOptionArr[index]" v-model="item.data" value-format="yyyy-MM-dd HH:mm:ss" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期">-->
            <!--            </el-date-picker>-->
            <el-button
              size="mini"
              style="margin-left: 5px"
              icon="el-icon-minus"
              v-if="list.length > 1"
              @click="deleteDate(index)"
            ></el-button>
            <el-button
              size="mini"
              style="margin-left: 0px"
              type="success"
              icon="el-icon-plus"
              :disabled="!item.data"
              v-if="index == list.length - 1"
              @click="addDate(index)"
            ></el-button>
          </div>
        </el-form-item>



      </el-form>

      <div class="lottery-rule" v-if="form.type == 'LOTTERY'">
        <div class="rule-label" style="text-align: center;font-size: larger;font-weight: bolder;margin-bottom: 15px">抽奖规则</div>
        <el-form ref="form2" :rules="rules" :model="lotteryRuleParam" label-width="180px" :inline="true">


          <el-form-item label="抽奖方式" prop="lotteryWay" v-if="form.type == 'LOTTERY'">
            <el-select v-model="lotteryRuleParam.lotteryWay" placeholder="请选择抽奖方式">
              <el-option label="根据库存量" value="STOCK"></el-option>
              <el-option label="固定概率" value="PROBABILITY"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="抽奖机会类型" prop="lotteryChanceWay">
            <el-select v-model="lotteryRuleParam.lotteryChanceWay" @change="lotteryChanceWayChange" placeholder="请选择抽奖机会类型">
              <el-option label="满足积分数即可抽奖" value="POINTS" selected="true"></el-option>
              <el-option label="满足业务规则获取抽奖机会" value="BUSINESS" selected="true"></el-option>
              <el-option label="两者都可" value="POINTS_BUSINESS" selected="true"></el-option>
            </el-select>
          </el-form-item>
          <div>
            <el-form-item label="是否限制抽奖次数" v-if="lotteryRuleParam.lotteryChanceWay == 'POINTS' || lotteryRuleParam.lotteryChanceWay == 'POINTS_BUSINESS'" prop="limitUserCount">
              <el-radio-group v-model="lotteryRuleParam.limitUserCount" @change="limitUserCountChange">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="lotteryRuleParam.limitUserCount" label="每人参加限制次数" prop="limitCount">
              <el-input-number :min="0" v-model="lotteryRuleParam.limitCount" style="width: 150px"></el-input-number>
            </el-form-item>
            <el-form-item v-if="lotteryRuleParam.limitUserCount" label="每人参加限制次数周期" prop="limitPeriod">
              <el-select v-model="lotteryRuleParam.limitPeriod" placeholder="请选择限制次数周期">
                <el-option label="日" value="DAY" selected="true"></el-option>
                <el-option label="月" value="MONTH" selected="true"></el-option>
                <el-option label="年" value="YEAR" selected="true"></el-option>
                <el-option label="永久" value="LIFE" selected="true"></el-option>
              </el-select>
            </el-form-item>
          </div>


          <el-form-item v-if="lotteryRuleParam.lotteryChanceWay == 'BUSINESS' || lotteryRuleParam.lotteryChanceWay == 'POINTS_BUSINESS'" label="是否限制业务获取抽奖机会" prop="limitBusinessAcquireLimitCount">
            <el-radio-group v-model="lotteryRuleParam.limitBusinessAcquireLimitCount" @change="limitBusinessAcquireLimitCountChange">
              <el-radio :label="true">是</el-radio>
              <el-radio :label="false">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="lotteryRuleParam.limitBusinessAcquireLimitCount" prop="businessAcquireLimitCount" label="每人获取抽奖机会限制次数">
            <el-input-number :min="0" v-model="lotteryRuleParam.businessAcquireLimitCount" style="width: 150px"></el-input-number>
          </el-form-item>
          <el-form-item v-if="lotteryRuleParam.limitBusinessAcquireLimitCount" label="每人获取抽奖机会限制次数周期" prop="businessAcquireLimitPeriod">
            <el-select v-model="lotteryRuleParam.businessAcquireLimitPeriod" placeholder="请选择限制次数周期">
              <el-option label="日" value="DAY" selected="true"></el-option>
              <el-option label="月" value="MONTH" selected="true"></el-option>
              <el-option label="年" value="YEAR" selected="true"></el-option>
              <el-option label="永久" value="LIFE" selected="true"></el-option>
            </el-select>
          </el-form-item>

          <div>
            <el-form-item label="是否限制奖品类型中奖次数"  prop="limitCommodityType">
              <el-radio-group v-model="lotteryRuleParam.limitCommodityType" @change="limitCommodityTypeChange">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="lotteryRuleParam.limitCommodityType" prop="commodityTypeLimit.limitCount" label="限制次数">
              <el-input-number :min="0" v-model="lotteryRuleParam.commodityTypeLimit.limitCount" style="width: 150px"></el-input-number>
            </el-form-item>



            <el-form-item v-if="lotteryRuleParam.limitCommodityType" label="限制次数周期" prop="commodityTypeLimit.limitCount">
              <el-select v-model="lotteryRuleParam.commodityTypeLimit.limitPeriod" placeholder="请选择限制次数周期">
                <el-option label="日" value="DAY" selected="true"></el-option>
                <el-option label="月" value="MONTH" selected="true"></el-option>
                <el-option label="年" value="YEAR" selected="true"></el-option>
                <el-option label="永久" value="LIFE" selected="true"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item v-if="lotteryRuleParam.limitCommodityType" prop="commodityTypeLimit.types" label="限制奖品类型">
              <el-checkbox-group v-model="lotteryRuleParam.commodityTypeLimit.types">
                <el-checkbox label="PHYSICAL" >实物商品</el-checkbox>
                <el-checkbox label="POINTS" >积分</el-checkbox>
                <el-checkbox label="COUPON" >优惠卷</el-checkbox>
                <el-checkbox label="POINTS_MALL_COUPON" >积分商城优惠卷</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </div>
        </el-form>


      </div>
      <div slot="footer" style="text-align: center; margin-top: 50px">
        <el-button type="primary" v-if="activity == null" @click="onSubmit()">立即添加</el-button>
        <el-button type="primary" v-if="activity != null" @click="onEdit()">保存</el-button>
        <el-button @click="onCancel">取消</el-button>
      </div>
    </div>
  </el-dialog>
</template>
<script>
import pointCenter from '@/api/pointCenter'

import { getLabelInOptions } from '@/helper/tool'
import { activityTypeList } from '@/views/point-center/components/config'
export default {
  components: {},
  props: {
    title: {
      type: String,
      default: '',
    },
    activity: {
      default: null,
    },
  },
  created() {
    if (this.activity != null) {
      this.isEdit = true
      this.form = JSON.parse(JSON.stringify(this.activity))
      if(this.form.type == 'LOTTERY'){
        console.log("abc")
        this.lotteryRuleParam =JSON.parse(JSON.stringify(this.activity.ruleParamObject))

        this.lotteryRuleParam.limitUserCount = this.lotteryRuleParam.limitCount !=null
        this.lotteryRuleParam.limitCommodityType = this.lotteryRuleParam.commodityTypeLimit !=null ;
        this.lotteryRuleParam.limitBusinessAcquireLimitCount = this.lotteryRuleParam.businessAcquireLimitCount !=null;
        if(!this.lotteryRuleParam.limitCommodityType){
          this.lotteryRuleParam.commodityTypeLimit={
            limitCount:null,
            limitPeriod:null,
            types:[]
          }
        }

        console.log("this.lotteryRuleParam",this.lotteryRuleParam)

      }

      let startDate
      startDate = new Date(this.activity.startTime)
      let endDate = new Date(this.activity.endTime)
      this.form.activityTime = [startDate, endDate]
      this.activityTime = [startDate, endDate]
      console.log(this.form)
      console.log(this.activity.pointsActivitySessions)
      if (this.activity.pointsActivitySessions != null) {
        this.form.isSession = true
        this.list = []
        this.activity.pointsActivitySessions.forEach((item) => {
          var data2 = []
          data2.push(new Date(item.startTime))
          data2.push(new Date(item.endTime))
          var data3 = {}
          data3.data = data2
          data3.id = item.id
          this.list.push(data3)
          console.log(this.list)
        })
      } else {
        this.form.isSession = false
      }
      console.log('表单值', this.form)
    }
  },
  data() {
    var checklimitCount = (rule, value, callback) => {
      if (this.form.limitUserCount && (value === null || value === '')) {
        callback(new Error('请输入限制次数'))
      } else {
        callback()
      }
    }
    return {
      activityTypeList: activityTypeList,
      imageUrl: null,
      list: [
        {
          data: '',
        },
      ],
      pickerOptionArr: [{}],
      form: {
        id: null,
        ruleParams: null,
        name: '',
        type: '',
        quantity: '',
        img: '',
        points: null,
        detail: '',
        prob: null,
        description: null,
        detailType: null,
        appCode: '',
        subAppCode: '',
        activityCode:'',
        eventCode: null,
        isSession: false,
        activityTime: [],
        lotteryRuleParam:null
      },
      lotteryRuleParam:{
        lotteryWay:'STOCK',
        lotteryChanceWay:'POINTS',
        winLimitCount:null,
        winLimitPeriod:null,
        limitCount:null,
        limitPeriod:null,
        businessAcquireLimitCount:null,
        businessAcquireLimitPeriod:null,
        limitBusinessAcquireLimitCount:null,
        limitCommodityType:null,
        limitUserCount:null,
        commodityTypeLimit:{
          limitCount:null,
          limitPeriod:null,
          types:[]
        }
      },
      rules: {
        activityBelong: [{ required: true, message: '请输入活动归属', trigger: 'blur' }],
        name: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
        appCode: [{ required: true, message: '请输入应用编码', trigger: 'blur' }],
        subAppCode: [{ required: true, message: '请输入子应用编码', trigger: 'blur' }],
        type: [{ required: true, message: '请输入活动类型', trigger: 'blur' }],
        isSession: [{ required: true, message: '请选择是否有场次', trigger: 'blur' }],
        limitUserPhysicalCount: [{ required: true, message: '请选择', trigger: 'blur' }],
        lotteryWay: [{ required: true, message: '请选择', trigger: 'blur' }],
        lotteryChanceWay: [{ required: true, message: '请选择', trigger: 'blur' }],
        limitCount: [{ validator: checklimitCount, trigger: 'blur' }],
      },

      isEdit: false,
      activityTime: [],
      dialogVisible: true,
      dialogVisible2: false,
      dialogImageUrl: '',
    }
  },
  methods: {

    limitUserCountChange(){
      if(!this.lotteryRuleParam.limitUserCount){
        this.lotteryRuleParam.limitCount=null
        this.lotteryRuleParam.limitPeriod=null
      }
    },
    limitBusinessAcquireLimitCountChange(){
      if(!this.lotteryRuleParam.limitBusinessAcquireLimitCount){
        this.lotteryRuleParam.businessAcquireLimitCount=null
        this.lotteryRuleParam.businessAcquireLimitPeriod=null
      }
    },
    limitCommodityTypeChange(){

      console.log("limitCommodityTypeChange",this.lotteryRuleParam.limitCommodityType)
      if(!this.lotteryRuleParam.limitCommodityType){
        console.log("limitCommodityTypeChange1",this.lotteryRuleParam.limitCommodityType)

        this.lotteryRuleParam.commodityTypeLimit= {types:[]}
      }
    },

    lotteryChanceWayChange(){
      if(this.lotteryRuleParam.lotteryChanceWay === 'BUSINESS'){
        this.lotteryRuleParam.limitUserCount =false
        this.lotteryRuleParam.limitCount =null
        this.lotteryRuleParam.limitPeriod =null
      }else if(this.lotteryRuleParam.lotteryChanceWay === 'POINTS'){
        this.lotteryRuleParam.limitBusinessAcquireLimitCount=false
        this.lotteryRuleParam.businessAcquireLimitCount=null
        this.lotteryRuleParam.businessAcquireLimitPeriod=null
      }
    },
    addDate(index) {
      let _this = this
      let endDate = _this.list[index].data[1]

      this.pickerOptionArr.splice(index + 1, 0, {
        disabledDate: (time) => {
          if (endDate) return time.getTime() < new Date(endDate).getTime() - 86400000 // -86400000是可以取当天日期,当天不允许重叠的话可以去掉
        },
      })
      this.list.splice(index + 1, 0, { data: '', status: '' })
    },

    deleteDate(index) {
      let len = this.list.length
      // 当长度小于3时忽视
      if (index == len - 2 && len > 2) {
        // 删除倒数第二条
        if (!this.list[len - 1].data) {
          // 且最后一条没数据 则需要给倒数第二条加disabledDate 默认是无disabledDate
          let endDate = this.list[index - 1].data[1]
          this.pickerOptionArr[len - 2] = {
            disabledDate: (time) => {
              if (endDate) return time.getTime() < new Date(endDate).getTime() - 86400000 // -86400000是可以取当天日期,当天不允许重叠的话可以去掉
            },
          }
        }
      }
      // 添加完规则后再删除数据
      if (index == 0) {
        this.pickerOptionArr.shift() // 首条数据删除 后面数据的规则不变
      } else {
        this.pickerOptionArr.pop() // 其他位置数据删除，后面数据的规则往前移一条
      }
      this.list.splice(index, 1)
    },

    onSubmit() {
      this.$refs['form'].validate((valid) => {
        if (!valid) {
          return false
        } else {
          if(this.form.type=='LOTTERY'){
            if (this.lotteryRuleParam.limitCommodityType == null ||!this.lotteryRuleParam.limitCommodityType) {
              this.lotteryRuleParam.commodityTypeLimit=null
            }
            this.form.lotteryRuleParam = this.lotteryRuleParam
          }
          var params = this.form

          params.startTime = this.activityTime[0].getTime()
          params.endTime = this.activityTime[1].getTime()
          params.pointsActivitySessions = []
          if (this.form.isSession) {
            this.list.forEach((item) => {
              var session = {}
              session.startTime = item.data[0].getTime()
              session.endTime = item.data[1].getTime()
              params.pointsActivitySessions.push(session)
            })
          }
          console.log(params)
          pointCenter.addPointActivity(params).then((response) => {
            console.log(response)
            this.$message({
              message: '添加成功',
              type: 'success',
              onClose: this.onCancel(),
            })
          })
        }
      })
    },
    onEdit() {
      console.log(this.form.activityTime)
      var params = this.form

      params.startTime = this.activityTime[0].getTime()
      params.endTime = this.activityTime[1].getTime()
      if(this.form.type=='LOTTERY'){
        if (this.lotteryRuleParam.limitCommodityType == null ||!this.lotteryRuleParam.limitCommodityType) {
          this.lotteryRuleParam.commodityTypeLimit=null
        }
        this.form.lotteryRuleParam = this.lotteryRuleParam
      }
      if (this.form.isSession) {
        params.pointsActivitySessions = []
        console.log(this.list)

        this.list.forEach((item) => {
          var session = {}
          session.startTime = item.data[0].getTime()
          session.endTime = item.data[1].getTime()
          session.id = item.id
          params.pointsActivitySessions.push(session)
        })
      }

      console.log(params)
      pointCenter.updatePointActivity(params).then((response) => {
        console.log(response)
        this.$message({
          message: '修改成功',
          type: 'success',
          onClose: this.onCancel(),
        })
      })
    },
    onCancel() {
      this.dialogVisible = false
    },
    async uploadFile(fileRaw) {
      console.log(fileRaw)
      this.fileList.push(fileRaw)
      this.$emit('update:fileList', this.fileList)
    },

    handleClick(tab, event) {
      console.log(tab, event)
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
