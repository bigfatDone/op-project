import Home from "@/views/Home.vue";
import menuContent from "@/views/menuContent.vue";
import Statement from "@/views/Statement.vue";
import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  {
    path: "/",
    redirect: {
      name: "home"
    }
  },
  {
    path: "/formManage/:instId/:type",
    name: "formManage",
    component: () => import("@/components/flow/formManage.vue"),
    props: true,
    meta: {
      single: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/home",
    name: "home",
    component: Home,
    meta: {
      anonymous: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/v-flowList",
    name: "v-flowList",
    component: () => import("@/components/flow/flowList.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },

  /* 跳转启动流程 */
  {
    path: "/agentStart/:defId/:leaderId",
    name: "defStart",
    component: () => import("@/components/flow/start.vue"),
    props: true,
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/iframe/:src",
    name: "iframe",
    component: () => import("@/views/Iframe.vue"),
    meta: {
      name: "通知公告",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/agent-notice/feishu",
    name: "AgentNoticeFeishu",
    component: () => import("@/views/Iframe.vue"),
    meta: {
      name: "通知公告",
      appCode: "ASSP",
      single: true,
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/pointGeneralGet",
    name: "pointGeneralGet",
    component: () => import("@/components/assp/djs/djsInfoGet.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/pointGeneralEdit/:id",
    name: "pointGeneralEdit",
    component: () => import("@/components/assp/djs/djsInfoEdit.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/start/:defId/:instId",
    name: "instStart",
    component: () => import("@/components/flow/start.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    props: true
  },
  /* 跳转任务详情 */
  {
    path: "/inst/:instId/:type",
    name: "inst",
    component: () => import("@/components/flow/task.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    props: true
  },
  /* 待阅列表跳转 */
  {
    path: "/inst/:instId/:type/:readId",
    name: "instRead",
    component: () => import("@/components/flow/task.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    props: true
  },
  /* 已阅列表跳转 */
  {
    path: "/inst/:instId/:type/:readType/:readDoneId",
    name: "instReadDone",
    component: () => import("@/components/flow/task.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    props: true
  },
  /* 我传阅的列表跳转 */
  {
    path: "/myRead/:instId/:readId/:myReadType",
    name: "myRead",
    component: () => import("@/components/flow/task.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    props: true
  },
  {
    path: "/inst/:instId",
    name: "defaultInst",
    component: () => import("@/components/flow/task.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    props: true
  },
  {
    path: "/task/:taskId/:leaderId",
    name: "task",
    component: () => import("@/components/flow/task.vue"),
    meta: {
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    props: true
  },
  /* 邮箱页面开始 */
  {
    path: "/v-mail",
    component: menuContent,
    children: [
      { path: "/", redirect: "v-mailList" },
      {
        path: "v-mailList",
        component: () => import("@/components/mail/mailList.vue")
      },
      {
        path: "v-linkmanList",
        component: () => import("@/components/mail/mailLinkmanList.vue")
      },
      {
        path: "v-settingList",
        component: () => import("@/components/mail/mailSettingList.vue")
      }
    ]
  },
  {
    path: "/mail/mailGet/:id",
    name: "mailGet",
    component: () => import("@/components/mail/mailGet.vue"),
    props: true
  },
  {
    path: "/mail/mailAdd",
    name: "mailAdd",
    component: () => import("@/components/mail/mailAdd.vue")
  },
  {
    path: "/mail/mailEdit/:id",
    name: "mailEdit",
    component: () => import("@/components/mail/mailEdit.vue"),
    props: true
  },
  {
    path: "/mail/linkmanEdit/:id",
    name: "mailLinkmanEdit",
    component: () => import("@/components/mail/mailLinkmanEdit.vue"),
    props: true
  },
  {
    path: "/mail/linkmanGet/:id",
    name: "mailLinkmanGet",
    component: () => import("@/components/mail/mailLinkmanGet.vue"),
    props: true
  },
  {
    path: "/mail/settingAdd",
    name: "mailSettingAdd",
    component: () => import("@/components/mail/mailSettingAdd.vue")
  },
  {
    path: "/mail/settingEdit/:id",
    name: "mailSettingEdit",
    component: () => import("@/components/mail/mailSettingEdit.vue"),
    props: true
  },
  {
    path: "/mail/settingGet/:id",
    name: "mailSettingGet",
    component: () => import("@/components/mail/mailSettingGet.vue"),
    props: true
  },
  /* 邮箱页面结束*/

  {
    path: "/v-personal",
    component: menuContent,
    children: [
      {
        path: "/",
        redirect: "v-approvalItem"
      },
      {
        path: "v-approvalItem",
        component: () =>
          import("@/components/approvalItem/approvalItemList.vue")
      },
      {
        path: "v-agent",
        component: () => import("@/components/agent/agentList.vue")
      },
      {
        path: "v-secretary",
        component: () => import("@/components/secretary/secretaryList.vue")
      },
      {
        path: "v-bpmDeputy",
        name: "bpmDeputy",
        component: () => import("@/components/bpmDeputy/bpmDeputyList.vue")
      }
    ]
  },
  {
    path: "/v-approvalItem",
    name: "approvalItem",
    component: () => import("@/components/approvalItem/approvalItemList.vue"),
    props: true
  },
  {
    path: "/approvalItem/approvalItemEdit/:id",
    name: "approvalItemEdit",
    component: () => import("@/components/approvalItem/approvalItemEdit.vue"),
    props: true
  },
  {
    path: "/approvalItem/approvalItemAdd",
    name: "approvalItemAdd",
    component: () => import("@/components/approvalItem/approvalItemAdd.vue"),
    props: true
  },
  {
    path: "/approvalItem/approvalItemGet/:id",
    name: "approvalItemGet",
    component: () => import("@/components/approvalItem/approvalItemGet.vue"),
    props: true
  },
  {
    path: "/v-agent",
    name: "agent",
    component: () => import("@/components/agent/agentList.vue"),
    props: true
  },
  {
    path: "/agent/agentAdd",
    name: "agentAdd",
    component: () => import("@/components/agent/agentAdd.vue"),
    props: true
  },
  {
    path: "/agent/agentEdit/:id",
    name: "agentEdit",
    component: () => import("@/components/agent/agentEdit.vue"),
    props: true
  },
  {
    path: "/agent/agentGet/:id",
    name: "agentGet",
    component: () => import("@/components/agent/agentGet.vue"),
    props: true
  },
  {
    path: "/secretary/secretaryEdit/:id",
    name: "secretaryEdit",
    component: () => import("@/components/secretary/secretaryEdit.vue"),
    props: true
  },
  {
    path: "/bpmDeputy/bpmDeputySetting/:id",
    name: "bpmDeputySetting",
    component: () => import("@/components/bpmDeputy/bpmDeputySetting.vue"),
    props: true
  },
  /* 跳转新闻动态列表 */
  {
    path: "/newsList/:type",
    name: "newsList",
    component: () => import("@/components/news/newsList.vue"),
    props: true
  },
  {
    path: "/news/:newsId",
    name: "newsGet",
    component: () => import("@/components/news/newsGet.vue"),
    props: true
  },
  // 预览文件
  {
    path: "/pdf/:src/:fileId",
    name: "pdf",
    component: () => import("@/components/common/pdf.vue"),
    props: true,
    meta: {
      single: true
    }
  },
  {
    path: "/iframeSrc/:iframeSrc/:fileId",
    name: "iframeSrc",
    component: () => import("@/components/common/iframeSrc.vue"),
    props: true,
    meta: {
      single: true
    }
  },
  {
    path: "/previewForm/:formId",
    name: "previewForm",
    component: () => import("@/components/common/previewForm.vue"),
    props: true,
    meta: {
      single: true
    }
  },
  {
    path: "/previewInstForm/:defId/:instId",
    name: "previewInstForm",
    component: () => import("@/components/common/previewInstForm.vue"),
    props: true,
    meta: {
      single: true
    }
  },
  {
    path: "/statement",
    component: Statement,
    children: [
      {
        path: "template/preview/:templateKey",
        component: () =>
          import("@/components/dataTemplate/templatePreview.vue"),
        props: true
      },
      {
        path: "template/preview/:templateKey/:single",
        component: () =>
          import("@/components/dataTemplate/templatePreview.vue"),
        props: true,
        meta: {
          single: true
        }
      },
      {
        path: "template/form/:templateKey/:action",
        component: () => import("@/components/dataTemplate/templateForm.vue"),
        props: true
      },
      {
        path: "querySql/queryView/:sqlAlias/:alias",
        component: () => import("@/components/querySql/querySqlContent.vue"),
        props: true
      }
    ]
  },
  {
    path: "/column/preview/:previewAlias",
    name: "columnpreview",
    component: () => import("@/views/ColumnPreview.vue"),
    props: true,
    meta: {
      single: true
    }
  },
  {
    path: "/sysMessage",
    name: "sysMessage",
    component: () => import("@/components/message/sysMessageList.vue")
  },
  // 短信管理
  {
    name: "shortMessageManage",
    path: "/shortMessageManage",
    component: emptyTemplate,
    children: [
      {
        name: "messgaeLog",
        path: "/messgaeLog",
        meta: {
          name: "短信提交记录",
          keepAlive: true
        },
        component: () => import("@/views/shortMessageManage/messgaeLog.vue")
      }
    ]
  },
  //设计师调整
  {
    path: "/designerLevel",
    name: "designerLevel",
    component: () => import("@/views/DesignerLevel/DesignerLevel.vue"),
    meta: {
      name: "设计师等级管理",
      keepAlive: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  }
];
