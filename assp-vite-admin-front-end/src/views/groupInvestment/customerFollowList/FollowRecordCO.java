package com.oppein.assp.investment.dto.clientobject;


import com.oppein.assp.investment.dto.enums.Channel;
import com.oppein.assp.investment.dto.enums.FollowStatus;
import com.oppein.assp.investment.dto.enums.FollowType;
import com.oppein.assp.investment.dto.enums.SourceChannelType;

import java.time.LocalDateTime;


public class FollowRecordCO {

    /**
     * 主键
     */
    private String id;

    /**
     * 意向客户id
     */
    private String potentialCustomerId;

    /**
     * 招商区域id
     */
    private String regionId;

    /**
     * 跟进状态：重点跟进:EMPHASIS、正常跟进:NORMAL、暂不考虑:NOT_CONSIDER、暂无位置:NO_POSITION、加盟完成:COMPLETED
     */
    private FollowStatus status;

    /**
     * 跟进形式：线下见面:OFFLINE_MEETING、微信:WECHAT、电话:PHONE、其他:OTHER
     */
    private FollowType type;

    /**
     * 跟进日期
     */
    private LocalDateTime followDt;

    /**
     * 跟进情况描述
     */
    private String situationDesc;

    /**
     * 下一步计划
     */
    private String nextStep;

    /**
     * 下一步跟进计划提醒
     */
    private LocalDateTime nextStepRemindDt;

    /**
     * 跟进人姓名
     */
    private String followPersonName;

    /**
     * 跟进人工号
     */
    private String followPersonNo;

    /**
     * 创建人名称
     */
    private String creator;

    /**
     * 创建人ID
     */
    private String creatorId;

    /**
     * 创建时间
     */
    private LocalDateTime createDt;

    /**
     * 最后修改人名称
     */
    private String lastUpdator;

    /**
     * 最后修改人ID
     */
    private String lastUpdatorId;

    /**
     * 最后修改时间
     */
    private LocalDateTime lastUpdateDt;

    /**
     * 删除时间
     */
    private LocalDateTime deleteDt;

    /**
     * 逻辑删除
     */
    private Integer deleted;

    /**
     * 客户姓名
     */
    private String customerName;

    /**
     * 客户手机号码
     */
    private String customerMobile;

    /**
     * 线下招商专员工号
     */
    private String staffNo;

    /**
     * 线下招商专员姓名
     */
    private String staffName;

    /**
     * 所属事业部
     */
    private String belongMarketClassify;

    /**
     * 所属事业部名称
     */
    private String belongMarketClassifyName;

    /**
     * 招商渠道：枚举：RETAIL：零售，OVERALL:整装
     */
    private Channel channel;

    /**
     * 品牌-品类名
     */
    private String brandCategoryName;

    /**
     * 品牌-品类code
     */
    private String brandCategoryCode;

    /**
     * 所属省级
     */
    private String province;

    /**
     * 所属地级市
     */
    private String city;

    /**
     * 所属县级
     */
    private String county;

    /**
     * 所属省级code
     */
    private Long provinceCode;

    /**
     * 所属地级市code
     */
    private Long cityCode;

    /**
     * 所属县级code
     */
    private Long countyCode;

    /**
     * 来源渠道
     */
    private SourceChannelType sourceChannel;

    public String getCustomerName() {
        return customerName;
    }

    public FollowRecordCO setCustomerName(String customerName) {
        this.customerName = customerName;
        return this;
    }

    public String getCustomerMobile() {
        return customerMobile;
    }

    public FollowRecordCO setCustomerMobile(String customerMobile) {
        this.customerMobile = customerMobile;
        return this;
    }

    public String getStaffNo() {
        return staffNo;
    }

    public FollowRecordCO setStaffNo(String staffNo) {
        this.staffNo = staffNo;
        return this;
    }

    public String getStaffName() {
        return staffName;
    }

    public FollowRecordCO setStaffName(String staffName) {
        this.staffName = staffName;
        return this;
    }

    public String getBelongMarketClassify() {
        return belongMarketClassify;
    }

    public FollowRecordCO setBelongMarketClassify(String belongMarketClassify) {
        this.belongMarketClassify = belongMarketClassify;
        return this;
    }

    public String getBelongMarketClassifyName() {
        return belongMarketClassifyName;
    }

    public FollowRecordCO setBelongMarketClassifyName(String belongMarketClassifyName) {
        this.belongMarketClassifyName = belongMarketClassifyName;
        return this;
    }

    public Channel getChannel() {
        return channel;
    }

    public FollowRecordCO setChannel(Channel channel) {
        this.channel = channel;
        return this;
    }

    public String getBrandCategoryName() {
        return brandCategoryName;
    }

    public FollowRecordCO setBrandCategoryName(String brandCategoryName) {
        this.brandCategoryName = brandCategoryName;
        return this;
    }

    public String getBrandCategoryCode() {
        return brandCategoryCode;
    }

    public FollowRecordCO setBrandCategoryCode(String brandCategoryCode) {
        this.brandCategoryCode = brandCategoryCode;
        return this;
    }

    public String getProvince() {
        return province;
    }

    public FollowRecordCO setProvince(String province) {
        this.province = province;
        return this;
    }

    public String getCity() {
        return city;
    }

    public FollowRecordCO setCity(String city) {
        this.city = city;
        return this;
    }

    public String getCounty() {
        return county;
    }

    public FollowRecordCO setCounty(String county) {
        this.county = county;
        return this;
    }

    public Long getProvinceCode() {
        return provinceCode;
    }

    public FollowRecordCO setProvinceCode(Long provinceCode) {
        this.provinceCode = provinceCode;
        return this;
    }

    public Long getCityCode() {
        return cityCode;
    }

    public FollowRecordCO setCityCode(Long cityCode) {
        this.cityCode = cityCode;
        return this;
    }

    public Long getCountyCode() {
        return countyCode;
    }

    public FollowRecordCO setCountyCode(Long countyCode) {
        this.countyCode = countyCode;
        return this;
    }

    public SourceChannelType getSourceChannel() {
        return sourceChannel;
    }

    public FollowRecordCO setSourceChannel(SourceChannelType sourceChannel) {
        this.sourceChannel = sourceChannel;
        return this;
    }

    public String getId() {
        return this.id;
    }

    public FollowRecordCO setId(String id) {
        this.id = id;
        return this;
    }

    public String getPotentialCustomerId() {
        return this.potentialCustomerId;
    }

    public FollowRecordCO setPotentialCustomerId(String potentialCustomerId) {
        this.potentialCustomerId = potentialCustomerId;
        return this;
    }

    public String getRegionId() {
        return this.regionId;
    }

    public FollowRecordCO setRegionId(String regionId) {
        this.regionId = regionId;
        return this;
    }

    public FollowStatus getStatus() {
        return status;
    }

    public FollowRecordCO setStatus(FollowStatus status) {
        this.status = status;
        return this;
    }

    public FollowType getType() {
        return type;
    }

    public FollowRecordCO setType(FollowType type) {
        this.type = type;
        return this;
    }

    public LocalDateTime getFollowDt() {
        return this.followDt;
    }

    public FollowRecordCO setFollowDt(LocalDateTime followDt) {
        this.followDt = followDt;
        return this;
    }

    public String getSituationDesc() {
        return this.situationDesc;
    }

    public FollowRecordCO setSituationDesc(String situationDesc) {
        this.situationDesc = situationDesc;
        return this;
    }

    public String getNextStep() {
        return this.nextStep;
    }

    public FollowRecordCO setNextStep(String nextStep) {
        this.nextStep = nextStep;
        return this;
    }

    public LocalDateTime getNextStepRemindDt() {
        return this.nextStepRemindDt;
    }

    public FollowRecordCO setNextStepRemindDt(LocalDateTime nextStepRemindDt) {
        this.nextStepRemindDt = nextStepRemindDt;
        return this;
    }

    public String getFollowPersonName() {
        return this.followPersonName;
    }

    public FollowRecordCO setFollowPersonName(String followPersonName) {
        this.followPersonName = followPersonName;
        return this;
    }

    public String getFollowPersonNo() {
        return this.followPersonNo;
    }

    public FollowRecordCO setFollowPersonNo(String followPersonNo) {
        this.followPersonNo = followPersonNo;
        return this;
    }

    public String getCreator() {
        return this.creator;
    }

    public FollowRecordCO setCreator(String creator) {
        this.creator = creator;
        return this;
    }

    public String getCreatorId() {
        return this.creatorId;
    }

    public FollowRecordCO setCreatorId(String creatorId) {
        this.creatorId = creatorId;
        return this;
    }

    public LocalDateTime getCreateDt() {
        return this.createDt;
    }

    public FollowRecordCO setCreateDt(LocalDateTime createDt) {
        this.createDt = createDt;
        return this;
    }

    public String getLastUpdator() {
        return this.lastUpdator;
    }

    public FollowRecordCO setLastUpdator(String lastUpdator) {
        this.lastUpdator = lastUpdator;
        return this;
    }

    public String getLastUpdatorId() {
        return this.lastUpdatorId;
    }

    public FollowRecordCO setLastUpdatorId(String lastUpdatorId) {
        this.lastUpdatorId = lastUpdatorId;
        return this;
    }

    public LocalDateTime getLastUpdateDt() {
        return this.lastUpdateDt;
    }

    public FollowRecordCO setLastUpdateDt(LocalDateTime lastUpdateDt) {
        this.lastUpdateDt = lastUpdateDt;
        return this;
    }

    public LocalDateTime getDeleteDt() {
        return this.deleteDt;
    }

    public FollowRecordCO setDeleteDt(LocalDateTime deleteDt) {
        this.deleteDt = deleteDt;
        return this;
    }

    public Integer getDeleted() {
        return this.deleted;
    }

    public FollowRecordCO setDeleted(Integer deleted) {
        this.deleted = deleted;
        return this;
    }

}