# addInvestmentCustomer.vue 表单字段说明

本文档根据 `addInvestmentCustomer.vue` 文件自动生成，用于说明页面中的表单字段、类型和权限。

## 权限说明逻辑

- **查看模式 (view)**: 所有字段均为只读。
- **新增模式 (add)**: 所有字段均可编辑。
- **编辑模式 (edit)**:
    - **待申请 (`YSQ`) 节点**: 大部分字段可编辑。
    - **待总经办审核 (`ZJMSH`) 节点**: 费用信息相关字段可编辑。
    - **其他流程节点**: 大部分字段为只读，部分字段（如客户意向、是否见面等）仍可编辑。

---

## 字段详情

| 区域 | 字段 Key | 字段描述 | 字段类型 | 权限说明 |
|:---|:---|:---|:---|:---|
| **基本信息** | `hasSysAgency` | 是否体系内经销商 | 单选框 (Radio) | 查看时只读，特定节点可编辑 |
| | `hasCustomerIntend` | 客户意向 | 单选框 (Radio) | 查看时只读，特定节点可编辑 |
| | `sourceChannel` | 来源渠道 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `hasMeeting` | 是否见面 | 单选框 (Radio) | 查看时只读，特定节点可编辑 |
| | `intendedCountyCode` | 欲投资城市 | 级联选择 (Cascading Select) | 查看时只读，特定节点可编辑 |
| | `intendedBrandCategoryCodes` | 欲投资品牌-品类 | 多选下拉 (Select Multiple) | 查看时只读，特定节点可编辑 |
| | `customerName` | 客户姓名 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `customerMobile` | 客户手机号码 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `gender` | 性别 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `educationalQualifications` | 学历 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `maritalStatus` | 婚姻状况 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `marriageCertificateUrl` | 结婚证 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `spouseIdCardUrl` | 配偶身份证 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `ethnic` | 民族 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `birthDate` | 出生日期 | 日期选择 (Date Picker) | 查看时只读，特定节点可编辑 |
| | `age` | 年龄 | 文本输入 (Input) | 自动计算，始终只读 |
| | `idCard` | 身份证号码 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `email` | 邮箱 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `houseCountyCode` | 户籍所在城市 | 级联选择 (Cascading Select) | 查看时只读，特定节点可编辑 |
| | `address` | 详细地址 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `intendedBrandCategoryNames` | 欲投资品牌品类名称 | 隐藏字段 (Hidden) | 查看时只读，特定节点可编辑 |
| **费用信息** | `performanceBondAmount` | 应缴履约保证金金额(元) | 数字输入 (Input Number) | 查看时只读，特定费用节点可编辑 |
| | `hasEarnestMoney` | 是否已交保证金 | 单选框 (Radio) | 查看时只读，特定费用节点可编辑 |
| | `intentDepositAmount` | 实缴履约保证金金额(元) | 数字输入 (Input Number) | 查看时只读，特定费用节点可编辑 |
| | `intentDepositAttment` | 保证金金额收据 | 文件上传 (File Upload) | 查看时只读，特定费用节点可编辑 |
| | `totalReceivedAmount` | 已开收款金额(元) | 显示字段 (Display) | 系统计算，只读显示 |
| | `refundAmount` | 退款金额(元) | 数字输入 (Input Number) | 查看时只读，特定费用节点可编辑 |
| | `refundVoucherUrl` | 退款支付凭证 | 文件上传 (File Upload) | 查看时只读，特定费用节点可编辑 |
| | `totalRefundAmount` | 已开退款金额(元) | 显示字段 (Display) | 系统计算，只读显示 |
| | `tkRemark` | 退款说明 | 文本域 (Textarea) | 查看时只读，特定费用节点可编辑 |
| **招商区域信息** | `belongMarketClassify` | 所属事业部 | 下拉选择 (Select) | 仅新增时可编辑 |
| | `channel` | 招商渠道 | 下拉选择 (Select) | 仅新增时可编辑 |
| | `partnerType` | 合作商类型 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `franchiseChannel` | 实际加盟渠道 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `belongLineName` | 所属线别 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `businessAreaName` | 经营区域 | 文本输入 (Input with Dialog) | 查看时只读，特定节点可编辑 |
| | `businessAreaId` | 经营区域ID | 隐藏字段 (Hidden) | 系统生成，不可编辑 |
| | `actualJoinAreaName` | 实际加盟区域名称 | 隐藏字段 (Hidden) | 系统生成，不可编辑 |
| | `marketLevel` | 市场等级 | 隐藏字段 (Hidden) | 系统生成，不可编辑 |
| | `businessLineAreaCode` | 业务线区域代码 | 隐藏字段 (Hidden) | 系统生成，不可编辑 |
| **工作/经商信息** | `hasDecorationCompany` | 是否装企公司 | 单选框 (Radio) | 查看时只读，特定节点可编辑 |
| | `hasCompetitiveProductAgents` | 是否竞品经销商 | 单选框 (Radio) | 查看时只读，特定节点可编辑 |
| | `currentBrand` | 当前经营品牌 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `currentCategory` | 当前经营品类 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `customCooperateBrand` | 定制合作品牌 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `cooperatePrice` | 合作价格(元) | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `currentShopArea` | 当前经营店面面积(㎡) | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `currentTurnover` | 当前经营项目年度销售业绩(㎡) | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `teamSituation` | 团队情况 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `remark` | 备注 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `companyName` | 公司名称 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `companyAddress` | 公司地址 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `companyModel` | 公司经营模式 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `legalPersonName` | 法人姓名 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `legalPersonRela` | 与法人关系 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `stockRightRatio` | 本人股权占比(%) | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `businessAge` | 经商年限 | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `employeeNum` | 员工数量 | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `shopNum` | 门店数量 | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `shopAreaSum` | 门店总面积(m²) | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `shopAddress` | 门店地址 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `shopRentSituation` | 门店租赁情况 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `workBusinessHis` | 历年工作/经商信息 | 表格 (Table) | 查看时只读，特定节点可编辑 |
| **加盟区域经营分析** | `previousYearTransferredSales` | 上年度转让门店业绩 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `currentYearSalesAtTransfer` | 截止转让时当年度业绩 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `localMarketAnalysis` | 当地市场分析 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `previousYearGdpDesc` | 上一年度GDP情况描述 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `previousYearPopulation` | 上一年度人口数量 | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `houseDeliveryDesc` | 交房情况描述 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `shoppingMallDesc` | 卖场情况描述 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `largeBusinessPerformance` | 大商业绩情况 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `competitorLayoutAndSales` | 竞品布局及业绩情况 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `localDecorationCompanies` | 当地装修公司情况 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `decorationCompanyName` | 装修公司名称 | 文本域 (Textarea) | 查看时只读，特定节点可编辑 |
| | `localRanking` | 当地排名 | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `completedHouseholds` | 完工户数 | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `storeArea` | 店面面积(m²) | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `averageOrderValue` | 均单值（万元） | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `franchiseType` | 加盟类型 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| **加盟经营计划与承诺** | `companyApplication` | 是否公司名义申请 | 单选框 (Radio) | 查看时只读，特定节点可编辑 |
| | `applicationCompanyName` | 申请公司名称 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `applicationCompanyEstablishmentDate` | 公司成立时间 | 日期选择 (Date Picker) | 查看时只读，特定节点可编辑 |
| | `applicationCompanyAddress` | 申请公司地址 | 文本输入 (Input) | 查看时只读，特定节点可编辑 |
| | `franchiseMode` | 加盟经营模式 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `cooperationPeopleCount` | 合作人数 | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `personalShareRatio` | 本人持股比例(%) | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `plannedInvestment` | 计划投入资金(万元) | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `annualSalesPlan` | 年度销售计划(万元) | 数字输入 (Input Number) | 查看时只读，特定节点可编辑 |
| | `voluntaryCompetitorTerminationDate` | 自愿放弃竞品合作终止日期 | 日期选择 (Date Picker) | 查看时只读，特定节点可编辑 |
| | `cooperationSuccessDate` | 合作成功日期 | 日期选择 (Date Picker) | 查看时只读，特定节点可编辑 |
| | `potentialStoreLayoutList` | 潜在意向开店布局 | 表格 (Table) | 查看时只读，特定节点可编辑 |
| | `potentialAdvertisingList` | 潜在广告投放承诺 | 表格 (Table) | 查看时只读，特定节点可编辑 |
| **加盟相关资料附件** | `idCardFront` | 身份证正面 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `idCardBack` | 身份证反面 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `educationCertificate` | 相关学历附件 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `personalAssetProof` | 个人资产证明附件 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `creditReport` | 信用报告附件 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `taxRecords` | 税务记录附件 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `leaseContractOrPropertyProof` | 店铺租赁合同/产权证明 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `businessLicense` | 营业执照附件 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `franchiseeFairnessCommitment` | 加盟类签订协议 | 文件列表 (File List) | 查看时只读，特定节点可编辑 |
| | `otherSupportMaterialsInternal` | 其他支持材料（内部提供） | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `exitAgreementUrl` | 转让类签订协议 | 文件列表 (File List) | 查看时只读，特定节点可编辑 |
| | `transferAgreementUrl` | 转让协议 | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| | `otherSupportMaterialsCustomer` | 其他支持材料（客户提供） | 文件上传 (File Upload) | 查看时只读，特定节点可编辑 |
| **跟进记录** | `status` | 跟进状态 | 单选框 (Radio) | 查看时只读，特定节点可编辑 |
| | `followRecordInfoList` | 跟进记录 | 表格 (Table) | 查看时只读，特定节点可编辑 |
| **推荐人信息** | `recommendedFranchise` | 是否为推荐加盟 | 单选框 (Radio) | 查看时只读，特定节点可编辑 |
| | `recommendationType` | 推荐类型 | 下拉选择 (Select) | 查看时只读，特定节点可编辑 |
| | `recommenderName` | 推荐人姓名 | 人员选择器 (User Selector) | 查看时只读，特定节点可编辑 |
| | `recommenderNo` | 推荐人工号 | 文本 (Text) | 自动填充，只读 |
| | `recommenderPhone` | 推荐人电话 | 文本 (Text) | 自动填充，只读 |
| | `calculateCommission` | 是否核算招商提成 | 单选框 (Radio) | 查看时只读，特定节点可编辑 |
| | `gloveSampleTime` | 首套下样时间 | 日期时间选择 (Datetime Picker) | 查看时只读，特定节点可编辑 |
| **招商专员信息** | `assignCO.staffName` | 招商专员姓名 | 显示字段 (Display) | 系统分配，只读显示 |
| | `assignCO.staffNo` | 招商专员工号 | 显示字段 (Display) | 系统分配，只读显示 |
| | `assignCO.staffMobile` | 招商专员手机号码 | 显示字段 (Display) | 系统分配，只读显示 |
| | `assignCO.staffStatus` | 职位状态 | 显示字段 (Display) | 系统分配，只读显示 |
| | `assignCO.staffDepartment` | 所属部门 | 显示字段 (Display) | 系统分配，只读显示 |

---

## 子表字段详细说明

### 1. 历年工作/经商信息子表 (workBusinessHis)

该子表通过表格形式管理用户的历年工作和经商经历。

| 字段Key | 字段标签 | 字段类型 | 数据类型 | 必填 | 说明 |
|---------|----------|----------|----------|------|------|
| `city` | 公司所在城市 | 文本输入 | String | 是 | 工作/经商所在城市 |
| `scale` | 公司经营规模 | 文本输入 | String | 是 | 公司规模描述 |
| `startDate` | 任职开始日期 | 日期选择 | String | 是 | 格式：YYYY-MM-DD |
| `endDate` | 任职结束日期 | 日期选择 | String | 是 | 格式：YYYY-MM-DD |
| `yearsOfService` | 任职年限 | 数字输入 | Number | 是 | 自动计算或手动输入 |
| `position` | 任职岗位 | 文本输入 | String | 是 | 具体职位名称 |
| `numberOfPeopleManaged` | 管理人数 | 数字输入 | Number | 否 | 管理的团队人数 |
| `jobDescription` | 工作内容 | 文本域 | String | 否 | 工作职责描述 |

### 2. 跟进记录子表 (followRecordInfoList)

该子表记录客户的跟进历史，由AddRecordInfo组件管理。

| 字段Key | 字段标签 | 字段类型 | 数据类型 | 必填 | 说明 |
|---------|----------|----------|----------|------|------|
| `followDt` | 跟进日期 | 日期选择 | String | 是 | 跟进的具体日期 |
| `type` | 跟进形式 | 下拉选择 | String | 是 | 跟进方式（电话、面谈等） |
| `situationDesc` | 跟进情况描述 | 文本域 | String | 是 | 详细的跟进情况 |
| `nextStep` | 下一步计划 | 文本域 | String | 否 | 后续跟进计划 |
| `nextStepRemindDt` | 下一步跟进计划提醒 | 日期选择 | String | 否 | 提醒日期 |
| `followPersonName` | 跟进人姓名 | 文本 | String | 是 | 跟进人员姓名 |
| `followPersonNo` | 跟进人工号 | 文本 | String | 是 | 跟进人员工号 |
| `createDt` | 跟进记录时间 | 日期时间 | String | 是 | 系统自动生成，格式：YYYY-MM-DD HH:mm:ss |

### 3. 潜在意向开店布局子表 (potentialStoreLayoutList)

通过PlanPromiseTable组件管理，记录客户的开店计划。

| 字段Key | 字段标签 | 字段类型 | 数据类型 | 必填 | 说明 |
|---------|----------|----------|----------|------|------|
| `storeAddressCode` | 店面地址 | 地区选择器 | String | 是 | 三级联动地区选择 |
| `storeAddress` | 店面地址名称 | 自动填充 | String | - | 根据地区代码自动生成 |
| `detailedStoreAddress` | 店面详细地址 | 文本域 | String | 是 | 最大长度100 |
| `renovationType` | 整改类型 | 下拉选择 | String | 是 | 整改类型选项 |
| `renovationTypeName` | 整改类型名称 | 自动填充 | String | - | 根据类型代码自动生成 |
| `storeNature` | 店面性质 | 下拉选择 | String | 是 | 店面性质选项 |
| `storeNatureName` | 店面性质名称 | 自动填充 | String | - | 根据性质代码自动生成 |
| `oldStoreName` | 承接老商店面名称 | 文本域 | String | - | 最大长度100 |
| `storeChannel` | 店面属性 | 下拉选择 | String | - | 店面渠道选项 |
| `storeChannelName` | 店面属性名称 | 自动填充 | String | - | 根据属性代码自动生成 |
| `storeArea` | 店面面积(m²) | 数字输入 | Number | 是 | 店面面积 |
| `rentCost` | 租金成本(元/m²/月) | 数字输入 | Number | - | 租金成本 |
| `decorationCost` | 装修费用(万元) | 数字输入 | Number | - | 装修预算 |
| `operatingCost` | 运营费用(万元) | 数字输入 | Number | - | 运营成本 |
| `annualSalesTarget` | 年度销售目标(万元) | 数字输入 | Number | 是 | 销售目标 |
| `openingDeadline` | 开业截止时间 | 日期选择 | String | 是 | 预计开业时间 |
| `leaseExpiryDate` | 租赁到期时间 | 日期选择 | String | - | 租约到期时间 |
| `storePhotos` | 店面照片 | 文件上传 | Array | - | 店面图片资料 |

### 4. 潜在广告投放承诺子表 (potentialAdvertisingList)

通过ThrowPromiseTable组件管理，记录客户的广告投放计划。

| 字段Key | 字段标签 | 字段类型 | 数据类型 | 必填 | 说明 |
|---------|----------|----------|----------|------|------|
| `advertisingType` | 广告投放类型 | 下拉选择 | String | 是 | 投放媒体类型 |
| `advertisingBudget` | 广告投放预算(万元) | 数字输入 | Number | 是 | 年度广告预算 |
| `advertisingDescription` | 广告投放描述 | 文本域 | String | 否 | 投放计划详细描述 |

## 字段统计汇总（已完成）

| 分类 | 主表字段数 | 子表字段数 | 总计 | 说明 |
|------|------------|------------|------|------|
| 系统控制字段 | 2 | 0 | 2 | 系统内部使用的控制字段 |
| 基本信息 | 32 | 0 | 32 | 包括个人基本信息和地址信息 |
| 费用信息 | 9 | 0 | 9 | 包括保证金、退款等费用相关 |
| 招商区域信息 | 10 | 0 | 10 | 包括事业部、渠道、区域等 |
| 工作/经商信息 | 21 | 8 | 29 | 包含历年工作经商信息子表 |
| 加盟区域经营分析 | 15 | 0 | 15 | 市场分析和经营数据 |
| 加盟经营计划与承诺 | 11 | 21 | 32 | 包含开店布局和广告投放子表 |
| 加盟相关资料附件 | 13 | 0 | 13 | 各类证件和材料上传 |
| 跟进记录 | 2 | 8 | 10 | 跟进状态和记录列表 |
| 推荐人信息 | 7 | 0 | 7 | 推荐人相关信息 |
| 招商专员信息 | 5 | 0 | 5 | 只读显示字段 |
| **总计** | **127** | **37** | **164** | 表单字段总数 |

### 权限配置页面更新情况

**已同步到 `fieldsPermission.vue` 的子表字段**：

1. **历年工作/经商信息子表** (workBusinessHisSub) - 8个字段
   - 公司所在城市、经营规模、任职日期、年限、岗位、管理人数、工作内容

2. **跟进记录子表** (followRecordSub) - 8个字段
   - 跟进日期、形式、情况描述、下一步计划、提醒日期、跟进人信息、记录时间

3. **潜在意向开店布局子表** (storeLayoutSub) - 18个字段
   - 店面地址、类型、性质、面积、成本、销售目标、开业时间等完整布局信息

4. **潜在广告投放承诺子表** (advertisingSub) - 3个字段
   - 广告类型、预算、描述等投放计划信息

所有子表字段均已配置合理的权限控制和字段类型，支持在不同业务流程节点下的动态显示和编辑控制。

---

## 字段权限控制开发计划 (已更新)

### 1. 需求概述

为了实现对表单字段在不同流程节点下的动态控制（显示/隐藏、必填、系统字段），我们需要开发一个可复用的权限配置组件。该组件将以表格形式清晰地展示所有字段，并允许通过开关（Switch）来配置它们在各个节点下的行为。

代码文件写到src/views/groupInvestment/fieldsPermission.vue

### 2. 核心交互

- **基础组件**: 使用 `el-table` 和 `el-switch`。
- **表格结构** (UI保持不变):
    - **表头**: `字段名` | `节点1` | `节点2` | `节点3` | `系统字段` | `必填`
    - **字段名**: 显示字段的 `label`。
    - **节点1/2/3**: 使用 `el-switch` 控制字段在对应节点是否**显示**。
    - **系统字段**: 使用 `el-switch` 标记字段是否为系统字段。
    - **必填**: 使用 `el-switch` 控制字段是否为必填。

### 3. 开发步骤

#### **步骤一: 定义初始数据结构**

此步骤保持不变。我们依然使用一个详细的 `JSON` 数组作为权限配置组件的内部数据源，因为它便于在UI上进行绑定和操作。

**初始数据结构示例 (`fieldsConfig.json`):**

```json
[
  {
    "key": "hasSysAgency",
    "label": "是否体系内经销商",
    "nodes": {
      "node1": true,
      "node2": true,
      "node3": false
    },
    "required": true,
    "systemKey": false
  },
  {
    "key": "hasCustomerIntend",
    "label": "客户意向",
    "nodes": {
      "node1": true,
      "node2": true,
      "node3": true
    },
    "required": true,
    "systemKey": false
  }
]
```

#### **步骤二: 创建权限配置组件 (`FieldPermissionControl.vue`)**

创建独立的Vue组件来封装权限配置逻辑。主要改动在于数据生成方法和事件触发。

- **Props** & **Data**: 保持不变。
- **Template**:
    - 表格部分保持不变。
    - 将原有的多个按钮替换为**一个**生成最终配置的按钮。
- **Methods**:
    - `generateFinalConfig()`: 此方法将取代原有的 `saveNodeConfig`。它会遍历内部的 `fields` 数组，并将其转换为**单一的、包含所有节点权限**的目标数据结构。

**`FieldPermissionControl.vue` 模板骨架 (已更新):**

```html
<template>
  <div>
    <el-table :data="fields" style="width: 100%">
      <el-table-column prop="label" label="字段名"></el-table-column>
      <el-table-column label="节点1">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.nodes.node1"></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="节点2">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.nodes.node2"></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="节点3">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.nodes.node3"></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="系统字段">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.systemKey"></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="必填">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.required"></el-switch>
        </template>
      </el-table-column>
    </el-table>
    <el-button @click="generateFinalConfig">生成最终配置</el-button>
  </div>
</template>

<script>
export default {
  props: {
    initialData: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      fields: JSON.parse(JSON.stringify(this.initialData)),
    };
  },
  methods: {
    generateFinalConfig() {
      const finalConfig = this.fields.map(field => {
        const permission = {};
        for (const nodeKey in field.nodes) {
          permission[nodeKey] = field.nodes[nodeKey] ? 'w' : 'n';
        }

        return {
          key: field.key,
          label: field.label,
          permission: permission,
          required: field.required,
          systemKey: field.systemKey,
        };
      });

      console.log('最终配置:', JSON.stringify(finalConfig, null, 2));
      this.$emit('config-generated', finalConfig);
    },
  },
};
</script>
```

#### **步骤三: 集成与使用**

1.  在父页面中引入 `FieldPermissionControl.vue` 组件。
2.  加载或定义 `fieldsConfig.json` 数据。
3.  将数据作为 `prop` 传入组件。
4.  监听 `config-generated` 事件，该事件会返回**一个包含所有字段完整配置的数组**，然后可以将其保存或发送到后端。

### 4. 最终产出

通过 `generateFinalConfig` 方法，可以生成一个符合最终接口要求的 `JSON` 数组。每个数组项的 `permission` 字段是一个对象，包含了该字段在所有节点下的显隐状态。

**最终数据结构示例:**

```json
[
  {
    "key": "hasSysAgency",
    "label": "是否体系内经销商",
    "permission": {
      "node1": "w",
      "node2": "w",
      "node3": "n"
    },
    "required": true,
    "systemKey": false
  },
  {
    "key": "hasCustomerIntend",
    "label": "客户意向",
    "permission": {
      "node1": "w",
      "node2": "w",
      "node3": "w"
    },
    "required": true,
    "systemKey": false
  }
]
```

---

## 新增字段说明

### 实际加盟渠道 (franchiseChannel)

**字段位置**: 招商区域信息 > 合作商类型下方

**字段描述**: 用于记录客户实际选择的加盟渠道类型，与招商渠道字段区分，更准确地反映客户的真实意向。

**字段配置**:
- **字段类型**: 下拉选择框 (Select)
- **是否必填**: 否
- **是否可清空**: 是
- **是否可搜索**: 是
- **权限控制**: 查看时只读，特定节点可编辑

**枚举值**:
| 选项值 | 显示名称 | 说明 |
|--------|----------|------|
| `RETAIL` | 零售 | 传统零售渠道 |
| `OVERALL` | 整装 | 整装渠道 |
| `PROJECT` | 工程 | 工程渠道 |
| `MIFORM` | miform | miform品牌渠道 |
| `MATERIAL` | 优材 | 优材渠道 |

**使用场景**:
1. 在客户明确意向后，记录其实际选择的加盟渠道
2. 用于统计分析不同渠道的加盟情况
3. 为后续的合作协议和费用计算提供依据

**与相关字段的关系**:
- **招商渠道 (channel)**: 主要用于新增时的初始设定，一般为"零售"或"整装"
- **实际加盟渠道 (franchiseChannel)**: 客户在了解详情后的最终选择，选项更丰富
- **合作商类型 (partnerType)**: 描述合作商的业务类型，与加盟渠道配合使用

**数据存储**:
- 数据库字段名: `franchise_channel`
- 数据类型: VARCHAR(20)
- 默认值: NULL
- 索引: 建议添加普通索引用于统计查询
