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
      <div class="yeContent">
        <el-descriptions title="签约信息" :column="3" size="" border>
          <el-descriptions-item label="签约状态">{{
            getLabelInOptionsLable(signing.applyStatus, signingApplyStatus)
          }}</el-descriptions-item>
          <el-descriptions-item label="失败原因" v-if="signing.applyStatus === 'AUDIT_FAIL'">{{
            signing.failReason
          }}</el-descriptions-item>
          <el-descriptions-item label="经销商id">{{ signing.orgId }}</el-descriptions-item>
          <el-descriptions-item label="签约类型">{{
            getLabelInOptionsLable(signing.type, signingType)
          }}</el-descriptions-item>
          <el-descriptions-item label="线上商户号" v-if="signing.applyStatus === 'AUDIT_SUCCESS'">{{
            signing.onlineMerchantNo
          }}</el-descriptions-item>
          <el-descriptions-item label="线下商户号" v-if="signing.applyStatus === 'AUDIT_SUCCESS'">{{
            signing.offlineMerchantNo
          }}</el-descriptions-item>
          <el-descriptions-item label="post通商户号" v-if="signing.applyStatus === 'AUDIT_SUCCESS'">{{
            signing.posMerchantNo
          }}</el-descriptions-item>
        </el-descriptions>

        <el-descriptions title="营业信息" :column="3" size="" border>
          <el-descriptions-item label="营业执照注册类型">{{
            getLabelInOptionsLable(signing.regMerType, regMerTypeOp)
          }}</el-descriptions-item>
          <el-descriptions-item label="营业执照名称">{{ signing.shopName }}</el-descriptions-item>
          <el-descriptions-item label="是否有营业场所">{{
            getLabelInOptionsLable(archivalDataCO.havingFixedBusiAddr, havingFixedBusiAddrOp)
          }}</el-descriptions-item>
          <el-descriptions-item label="营业地址">
            {{
              archivalDataCO.shopProvinceName +
              archivalDataCO.shopCityName +
              archivalDataCO.shopCountryName +
              archivalDataCO.shopAddrExt
            }}</el-descriptions-item
          >
          <el-descriptions-item label="社会统一代码">{{ archivalDataCO.shopLic }}</el-descriptions-item>
          <el-descriptions-item label="所属行业">{{ signing.mccName }}</el-descriptions-item>
        </el-descriptions>

        <div class="yezzImg nr">
          <div class="yezzImgtitle title">营业执照</div>
          <div>
            <el-image
              style="width: 100px; height: 100px"
              v-for="(src, index) in yezzList"
              :key="index"
              :src="src"
              :preview-src-list="yezzList"
            >
            </el-image>
          </div>
        </div>
        <div class="yecdImg nr">
          <div class="yecdImgtitle title">营业场地照片(门头照片）</div>
          <div>
            <el-image
              style="width: 100px; height: 100px"
              v-for="(src, index) in yemtmgList"
              :key="index"
              :src="src"
              :preview-src-list="yemtmgList"
            >
            </el-image>
          </div>
        </div>
        <div class="snImg nr">
          <div class="snImgtitle title">营业场地照片(室内照片）</div>
          <div>
            <el-image
              style="width: 100px; height: 100px"
              v-for="(src, index) in yeshineitmgList"
              :key="index"
              :src="src"
              :preview-src-list="yeshineitmgList"
            >
            </el-image>
          </div>
        </div>
      </div>
      <div class="frContent" style="margin-top: 10px">
        <el-descriptions title="法人信息" :column="3" border>
          <el-descriptions-item label="法人姓名">{{ archivalDataCO.legalName }}</el-descriptions-item>
          <el-descriptions-item label="法人电话">{{ archivalDataCO.legalMobile }}</el-descriptions-item>
          <el-descriptions-item label="法人邮箱">{{ archivalDataCO.legalEmail }}</el-descriptions-item>
          <el-descriptions-item label="法人身份证号码"> {{ archivalDataCO.legalIdcardNo }}</el-descriptions-item>
          <el-descriptions-item label="法人代表证件截止日期">{{
            archivalDataCO.legalCardDeadline
          }}</el-descriptions-item>
        </el-descriptions>

        <div>
          <div class="snImgtitle title">身份证正面照(国徽面）</div>
          <div>
            <el-image
              style="width: 100px; height: 100px"
              v-for="(src, index) in sfzzmzimgList"
              :key="index"
              :src="src"
              :preview-src-list="sfzzmzimgList"
            >
            </el-image>
          </div>
        </div>
        <div>
          <div class="snImgtitle title">身份证反面照(人像面）</div>
          <div>
            <el-image
              style="width: 100px; height: 100px"
              v-for="(src, index) in sfzfmimgList"
              :key="index"
              :src="src"
              :preview-src-list="sfzfmimgList"
            >
            </el-image>
          </div>
        </div>
      </div>
      <div class="kggdContent" style="margin-top: 10px">
        <el-descriptions title="控股股东信息" :column="3" border>
          <el-descriptions-item label="控股股东姓名">{{ archivalDataCO.shareholderName }}</el-descriptions-item>
          <el-descriptions-item label="控股股东证件类型">{{
            getLabelInOptionsLable(archivalDataCO.shareholderCertType, shareholderCertTypeOp)
          }}</el-descriptions-item>
          <el-descriptions-item label="控股股东证件号码">{{ archivalDataCO.shareholderCertno }}</el-descriptions-item>
          <el-descriptions-item label="控股股东证件截止日期">
            {{ archivalDataCO.shareholderCertExpire }}</el-descriptions-item
          >
          <el-descriptions-item label="控股股东地址">
            <template slot="label"><i class="el-icon-location-outline"></i>控股股东地址</template
            >{{ archivalDataCO.shareholderHomeAddr }}</el-descriptions-item
          >
        </el-descriptions>

        <div class="syr">
          <div style="font-weight: bolder; font-size: 15px; margin-bottom: 10px; margin-top: 10px">受益人列表</div>
          <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="bnfName" label="受益人姓名" width="180"> </el-table-column>
            <el-table-column prop="bnfCertType" label="受益人证件类型" width="180">
              <template slot-scope="scope">
                <span style="margin-left: 10px">{{ scope.row.bnfCertType === '1' ? '身份证' : '其他' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="bnfCertno" label="受益人证件号码"> </el-table-column>
            <el-table-column prop="bnfCertExpire" label="受益人证件截止日期"> </el-table-column>
            <el-table-column prop="bnfHomeAddr" label="受益人家庭住址"> </el-table-column>
          </el-table>
        </div>
      </div>
      <div class="yhkxiContent" style="margin-top: 10px">
        <el-descriptions title="银行卡信息" :column="3" border>
          <el-descriptions-item label="账户类型">{{
            getLabelInOptionsLable(signing.bankAcctType, bankAcctTypeOp)
          }}</el-descriptions-item>
          <el-descriptions-item label="开户帐号名称">{{ signing.bankAcctName }}</el-descriptions-item>
          <el-descriptions-item label="开户银行账号">{{ signing.bankAcctNo }}</el-descriptions-item>
          <el-descriptions-item label="开户所在地">
            {{ archivalDataCO.bankAcctProvinceName + archivalDataCO.bankAcctCityName }}</el-descriptions-item
          >
          <el-descriptions-item label="所属支行">{{ signing.bankName }}</el-descriptions-item>
        </el-descriptions>
        <div>
          <div class="snImgtitle title">开户许可证(人像面）</div>
          <div>
            <el-image
              style="width: 100px; height: 100px"
              v-for="(src, index) in khxkzList"
              :key="index"
              :src="src"
              :preview-src-list="khxkzList"
            >
            </el-image>
          </div>
        </div>
        <div>
          <div class="snImgtitle title">银行卡正面</div>
          <div>
            <el-image
              style="width: 100px; height: 100px"
              v-for="(src, index) in yhkzmList"
              :key="index"
              :src="src"
              :preview-src-list="yhkzmList"
            >
            </el-image>
          </div>
        </div>
        <div>
          <div class="snImgtitle title">银行卡反面</div>
          <div>
            <el-image
              style="width: 100px; height: 100px"
              v-for="(src, index) in yhkfmList"
              :key="index"
              :src="src"
              :preview-src-list="yhkfmList"
            >
            </el-image>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>
<script>
import payCenterApi from '@/api/payCneter'
import { getLabelInOptions } from '@/helper/tool'
import { reconcilationTypeList, transferPayStatusList, ompensateTypeList } from '../config.js'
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
    this.getSigningDetail()
  },
  data() {
    return {
      signingApplyStatus: [
        { value: 'SIGNING', label: '签约中' },
        { value: 'SIGNING_SUCCESS', label: '签约成功' },
        { value: 'AUDITING', label: '入网审核中' },
        { value: 'AUDIT_SUCCESS', label: '入网成功' },
        { value: 'AUDIT_FAIL', label: '入网失败' },
      ],
      regMerTypeOp: [
        { value: '00', label: '企业商户' },
        { value: '01', label: '个人商户' },
      ],
      havingFixedBusiAddrOp: [
        { value: 0, label: '没有' },
        { value: 1, label: '有' },
      ],
      bankAcctTypeOp: [
        { value: 'PERSON', label: '个人账户' },
        { value: 'COMPANY', label: '公司账户' },
      ],
      shareholderCertTypeOp: [
        { value: '1', label: '身份证' },
        { value: '2', label: '护照' },
      ],
      signingType: [
        { value: 'APPLY_MERCHANT', label: '申请主商户' },
        { value: 'APPLY_SUB_MERCHANT', label: '申请子商户' },
      ],
      tableData: [],
      archivalDataCO: {},
      signing: {},
      imgList: ['https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/MTDS/Public/713517941157040128.jpg'],
      yezzList: [],
      yemtmgList: [],
      yeshineitmgList: [],
      sfzzmzimgList: [],
      sfzfmimgList: [],
      khxkzList: [],
      yhkzmList: [],
      yhkfmList: [],
      dialogVisible: true,
      dialogVisible2: false,
      dialogImageUrl: '',
      fileList: [{ url: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/MTDS/Public/713517941157040128.jpg' }],
      file: { url: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/MTDS/Public/713517941157040128.jpg' },
    }
  },
  methods: {
    getLabelInOptionsLable(val, options) {
      let _val = val
      for (const item of options) {
        if (item.value === val) {
          _val = item.label
        }
      }
      return _val
    },
    getSigningDetail() {
      console.log(this.id)
      payCenterApi.getUnionPaySigningDetail(this.id).then((response) => {
        console.log(response)
        this.signing = response
        this.tableData = response.archivalDataCO.bnfList
        this.archivalDataCO = this.signing.archivalDataCO
        this.signing.archivalDataCO.picList.forEach((e) => {
          if (e.documentType === '0001') {
            this.sfzzmzimgList.push(e.filePath)
          } else if (e.documentType === '0011') {
            this.sfzfmimgList.push(e.filePath)
          } else if (e.documentType === '0002') {
            this.yezzList.push(e.filePath)
          } else if (e.documentType === '0005') {
            this.yemtmgList.push(e.filePath)
          } else if (e.documentType === '0015') {
            this.yeshineitmgList.push(e.filePath)
          } else if (e.documentType === '0006') {
            this.khxkzList.push(e.filePath)
          } else if (e.documentType === '0025') {
            this.yhkzmList.push(e.filePath)
          } else if (e.documentType === '0026') {
            this.yhkfmList.push(e.filePath)
          }
        })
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
.yeTitle {
  font-weight: bolder;
  font-size: 20px;
  border-bottom: 1px solid #ccc;
  margin-top: 15px;
  margin-bottom: 15px;
}
.mainContent {
  height: 650px;
  overflow: auto;
}
.el-form-item__label {
  font-weight: bolder;
  font-size: 15px;
}
.title {
  font-weight: bolder;
  font-size: 15px;
  margin-top: 15px;
  margin-bottom: 15px;
}
</stype>
