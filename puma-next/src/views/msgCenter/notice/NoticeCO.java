package com.oppein.miop.msgcenter.dto.clientobject;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.oppein.framework.dto.ClientObject;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDateTime;


public class NoticeCO extends ClientObject {

    private String id;
    /**
     * traceId
     */
    private String traceId;
    /**
     * 消息ID
     */
    private String messageId;
    /**
     * 系统
     */
    private String sysPlatform;
    /**
     * 模块
     */
    private String sysModule;
    /**
     * 节点
     */
    private String sysNode;
    private String sysNodeCategory;
    /**
     * 标题
     */
    private String title;
    /**
     * 内容
     */
    private String content;
    /**
     * 消息类型
     */
    private String msgType;
    /**
     * 发送者
      */
    private String sender;
    /**
     * 发送者ID
     */
    private String senderId;
    /**
     * 接收者
     */
    private String receiver;
    /**
     * 接收者ID
     */
    private String receiverId;
    /**
     * 客户端ID
     */
    private String clientId;
    /**
     * 业务标签
     */
    private String businessLabel;
    /**
     * 业务ID
     */
    private String businessId;
    /**
     * 通道
     */
    private String channel;
    /**
     * 推送结果
     */
    private String pushResult;
    /**
     * 推送时间
     */
    private LocalDateTime pushDt;
    /**
     * 推送终端
     */
    private String pushTerminal;
    /**
     * 推送终端系统
     */
    private String pushTerminalOS;
    /**
     * 创建时间
     */
    private LocalDateTime createDt;
    /**
     * 最后更新时间
     */
    private LocalDateTime lastUpdateDt;
    /**
     * 过期时间
     */
    private LocalDateTime expireDt;
    /**
     * 离线消息推送生效天数
     */
    private Integer offlineMsgPushEffectiveDay;
    /**
     * mc_push_type表的code字段
     */
    private String pushTypeCode;

    public NoticeCO() {
    }


    public String getId() {
        return this.id;
    }

    public String getTraceId() {
        return this.traceId;
    }

    public String getMessageId() {
        return this.messageId;
    }

    public String getSysPlatform() {
        return this.sysPlatform;
    }

    public String getSysModule() {
        return this.sysModule;
    }

    public String getSysNode() {
        return this.sysNode;
    }

    public String getSysNodeCategory() {
        return this.sysNodeCategory;
    }

    public String getTitle() {
        return this.title;
    }

    public String getContent() {
        return this.content;
    }

    public String getMsgType() {
        return this.msgType;
    }

    public String getSender() {
        return this.sender;
    }

    public String getSenderId() {
        return this.senderId;
    }

    public String getReceiver() {
        return this.receiver;
    }

    public String getReceiverId() {
        return this.receiverId;
    }

    public String getClientId() {
        return this.clientId;
    }

    public String getBusinessLabel() {
        return this.businessLabel;
    }

    public String getBusinessId() {
        return this.businessId;
    }

    public String getChannel() {
        return this.channel;
    }

    public String getPushResult() {
        return this.pushResult;
    }

    public LocalDateTime getPushDt() {
        return this.pushDt;
    }

    public String getPushTerminal() {
        return this.pushTerminal;
    }

    public String getPushTerminalOS() {
        return this.pushTerminalOS;
    }

    public LocalDateTime getCreateDt() {
        return this.createDt;
    }

    public LocalDateTime getLastUpdateDt() {
        return this.lastUpdateDt;
    }

    public LocalDateTime getExpireDt() {
        return this.expireDt;
    }

    public Integer getOfflineMsgPushEffectiveDay() {
        return this.offlineMsgPushEffectiveDay;
    }

    public void setId(String id) {
        this.id = id;
    }

    public void setTraceId(String traceId) {
        this.traceId = traceId;
    }

    public void setMessageId(String messageId) {
        this.messageId = messageId;
    }

    public void setSysPlatform(String sysPlatform) {
        this.sysPlatform = sysPlatform;
    }

    public void setSysModule(String sysModule) {
        this.sysModule = sysModule;
    }

    public void setSysNode(String sysNode) {
        this.sysNode = sysNode;
    }

    public void setSysNodeCategory(String sysNodeCategory) {
        this.sysNodeCategory = sysNodeCategory;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public void setMsgType(String msgType) {
        this.msgType = msgType;
    }

    public void setSender(String sender) {
        this.sender = sender;
    }

    public void setSenderId(String senderId) {
        this.senderId = senderId;
    }

    public void setReceiver(String receiver) {
        this.receiver = receiver;
    }

    public void setReceiverId(String receiverId) {
        this.receiverId = receiverId;
    }

    public void setClientId(String clientId) {
        this.clientId = clientId;
    }

    public void setBusinessLabel(String businessLabel) {
        this.businessLabel = businessLabel;
    }

    public void setBusinessId(String businessId) {
        this.businessId = businessId;
    }

    public void setChannel(String channel) {
        this.channel = channel;
    }

    public void setPushResult(String pushResult) {
        this.pushResult = pushResult;
    }

    public void setPushDt(LocalDateTime pushDt) {
        this.pushDt = pushDt;
    }

    public void setPushTerminal(String pushTerminal) {
        this.pushTerminal = pushTerminal;
    }

    public void setPushTerminalOS(String pushTerminalOS) {
        this.pushTerminalOS = pushTerminalOS;
    }

    public void setCreateDt(LocalDateTime createDt) {
        this.createDt = createDt;
    }

    public void setLastUpdateDt(LocalDateTime lastUpdateDt) {
        this.lastUpdateDt = lastUpdateDt;
    }

    public void setExpireDt(LocalDateTime expireDt) {
        this.expireDt = expireDt;
    }

    public void setOfflineMsgPushEffectiveDay(Integer offlineMsgPushEffectiveDay) {
        this.offlineMsgPushEffectiveDay = offlineMsgPushEffectiveDay;
    }

    public String getPushTypeCode() {
        return pushTypeCode;
    }

    public NoticeCO setPushTypeCode(String pushTypeCode) {
        this.pushTypeCode = pushTypeCode;
        return this;
    }

    @Override
    public String toString() {
        return "NoticeCO{" +
                "id='" + id + '\'' +
                ", traceId='" + traceId + '\'' +
                ", messageId='" + messageId + '\'' +
                ", sysPlatform='" + sysPlatform + '\'' +
                ", sysModule='" + sysModule + '\'' +
                ", sysNode='" + sysNode + '\'' +
                ", sysNodeCategory='" + sysNodeCategory + '\'' +
                ", title='" + title + '\'' +
                ", content='" + content + '\'' +
                ", msgType='" + msgType + '\'' +
                ", sender='" + sender + '\'' +
                ", senderId='" + senderId + '\'' +
                ", receiver='" + receiver + '\'' +
                ", receiverId='" + receiverId + '\'' +
                ", clientId='" + clientId + '\'' +
                ", businessLabel='" + businessLabel + '\'' +
                ", businessId='" + businessId + '\'' +
                ", channel='" + channel + '\'' +
                ", pushResult='" + pushResult + '\'' +
                ", pushDt=" + pushDt +
                ", pushTerminal='" + pushTerminal + '\'' +
                ", pushTerminalOS='" + pushTerminalOS + '\'' +
                ", createDt=" + createDt +
                ", lastUpdateDt=" + lastUpdateDt +
                ", expireDt=" + expireDt +
                ", offlineMsgPushEffectiveDay=" + offlineMsgPushEffectiveDay +
                ", pushTypeCode='" + pushTypeCode + '\'' +
                '}';
    }
}
