import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  {
    path: "/electronicSignatureManage",
    name: "electronicSignatureManage",
    component: emptyTemplate,
    meta: {
      name: "电子签签订管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    children: [
      {
        path: "/eleParameterLibraryManage",
        name: "eleParameterLibraryManage",
        component: () =>
          import("@/views/electronicSignature/eleParameterLibraryManage"),
        meta: {
          name: "电子签参数库管理",
          appCode: "ASSP",
          subAppCode: "ASSPPC001",
          keepAlive: true
        }
      },
      {
        path: "/createEleParameterLibrary",
        name: "createEleParameterLibrary",
        component: () =>
          import(
            "@/views/electronicSignature/eleParameterLibraryManage/createEleParameterLibrary"
          ),
        meta: {
          name: "创建参数库",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/editEleParameterLibrary",
        name: "editEleParameterLibrary",
        component: () =>
          import(
            "@/views/electronicSignature/eleParameterLibraryManage/createEleParameterLibrary"
          ),
        meta: {
          name: "编辑参数库",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/viewEleParameterLibrary",
        name: "viewEleParameterLibrary",
        component: () =>
          import(
            "@/views/electronicSignature/eleParameterLibraryManage/createEleParameterLibrary"
          ),
        meta: {
          name: "查看参数库",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/eleTemplateManage",
        name: "eleTemplateManage",
        component: () =>
          import("@/views/electronicSignature/eleTemplateManage"),
        meta: {
          name: "文档模板管理",
          appCode: "ASSP",
          subAppCode: "ASSPPC001",
          keepAlive: true
        }
      },
      {
        path: "/createEleTemplate",
        name: "createEleTemplate",
        component: () =>
          import(
            "@/views/electronicSignature/eleTemplateManage/createEleTemplate"
          ),
        meta: {
          name: "创建电子签模板",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/editEleTemplate",
        name: "editEleTemplate",
        component: () =>
          import(
            "@/views/electronicSignature/eleTemplateManage/createEleTemplate"
          ),
        meta: {
          name: "编辑电子签",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/previewEleTemplate",
        name: "previewEleTemplate",
        component: () =>
          import(
            "@/views/electronicSignature/eleTemplateManage/previewEleTemplate"
          ),
        meta: {
          name: "预览电子签模板",
          appCode: "ASSP",
          subAppCode: "ASSPPC001",
          single: true
        }
      },
      {
        path: "/viewEleTemplate",
        name: "viewEleTemplate",
        component: () =>
          import(
            "@/views/electronicSignature/eleTemplateManage/createEleTemplate"
          ),
        meta: {
          name: "电子签详情页",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/groupEleTemplateManage",
        name: "groupEleTemplateManage",
        component: () =>
          import("@/views/electronicSignature/eleTemplateManage"),
        meta: {
          name: "集团文档模板管理",
          appCode: "ASSP",
          subAppCode: "ASSPPC001",
          keepAlive: true
        }
      },
      {
        path: "/createGroupEleTemplate",
        name: "createGroupEleTemplate",
        component: () =>
          import(
            "@/views/electronicSignature/eleTemplateManage/createEleTemplate"
          ),
        meta: {
          name: "创建集团电子签模板",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/copyGroupEleTemplate",
        name: "copyGroupEleTemplate",
        component: () =>
          import(
            "@/views/electronicSignature/eleTemplateManage/createEleTemplate"
          ),
        meta: {
          name: "复制集团电子签",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/viewGroupEleTemplate",
        name: "viewGroupEleTemplate",
        component: () =>
          import(
            "@/views/electronicSignature/eleTemplateManage/createEleTemplate"
          ),
        meta: {
          name: "集团电子签详情页",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/editGroupEleTemplate",
        name: "editGroupEleTemplate",
        component: () =>
          import(
            "@/views/electronicSignature/eleTemplateManage/createEleTemplate"
          ),
        meta: {
          name: "编辑集团电子签",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/eleDeliverManage",
        name: "eleDeliverManage",
        component: () => import("@/views/electronicSignature/eleDeliverManage"),
        meta: {
          name: "文档发布管理",
          appCode: "ASSP",
          subAppCode: "ASSPPC001",
          keepAlive: true
        }
      },
      {
        path: "/handleEleDeliver/create",
        name: "createEleDeliver",
        component: () =>
          import(
            "@/views/electronicSignature/eleDeliverManage/createEleDeliver"
          ),
        meta: {
          name: "创建电子签发布",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/handleEleDeliver/edit",
        name: "editEleDeliver",
        component: () =>
          import(
            "@/views/electronicSignature/eleDeliverManage/createEleDeliver"
          ),
        meta: {
          name: "编辑电子签发布",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/handleEleDeliver/view",
        name: "viewEleDeliver",
        component: () =>
          import(
            "@/views/electronicSignature/eleDeliverManage/createEleDeliver"
          ),
        meta: {
          name: "电子签发布详情页",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/handleEleDeliver/:action?",
        name: "handleEleDeliver",
        component: () =>
          import(
            "@/views/electronicSignature/eleDeliverManage/createEleDeliver"
          ),
        meta: {
          name: "处理电子签发布",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        },
        props: true
      },
      {
        path: "/eleSignManage",
        name: "eleSignManage",
        component: emptyTemplate,
        meta: {
          name: "文档签署管理",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        },
        children: [
          {
            path: "/signFilesDetail",
            name: "signFilesDetail",
            component: () =>
              import(
                "@/views/electronicSignature/eleSignManage/signFilesDetail"
              ),
            meta: {
              name: "签署文档明细",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          },
          {
            path: "/cancelFilesDetail",
            name: "cancelFilesDetail",
            component: () =>
              import(
                "@/views/electronicSignature/eleSignManage/signFilesDetail"
              ),
            meta: {
              name: "作废文档明细",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          }
        ]
      },
      {
        path: "/myEleSign",
        name: "myEleSign",
        component: () =>
          import("@/views/electronicSignature/eleSignManage/signFilesDetail"),
        meta: {
          name: "我的签署文档",
          appCode: "ASSP",
          subAppCode: "ASSPPC001",
          keepAlive: true
        }
      },
      {
        path: "/eleSignFilesManage",
        name: "eleSignFilesManage",
        component: emptyTemplate,
        meta: {
          name: "资料管理",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        },
        children: [
          {
            path: "/signFilesDeliver",
            name: "signFilesDeliver",
            component: () =>
              import(
                "@/views/electronicSignature/eleSignFilesManage/signFilesDeliverList"
              ),
            meta: {
              name: "资料发布",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          },
          {
            path: "/marketSignFilesDeliver",
            name: "marketSignFilesDeliver",
            component: () =>
              import(
                "@/views/electronicSignature/eleSignFilesManage/marketSignFilesDeliverList"
              ),
            meta: {
              name: "资料收集通知",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/signFilesDeliverCreate",
            name: "signFilesDeliverCreate",
            component: () =>
              import(
                "@/views/electronicSignature/eleSignFilesManage/signFilesDeliverEdit"
              ),
            meta: {
              name: "创建资料发布",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/signFilesDeliverEdit",
            name: "signFilesDeliverEdit",
            component: () =>
              import(
                "@/views/electronicSignature/eleSignFilesManage/signFilesDeliverEdit"
              ),
            meta: {
              name: "编辑资料发布",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/signFilesDeliverView",
            name: "signFilesDeliverView",
            component: () =>
              import(
                "@/views/electronicSignature/eleSignFilesManage/signFilesDeliverEdit"
              ),
            meta: {
              name: "查看资料发布",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/signFilesApplyDetail",
            name: "signFilesApplyDetail",
            component: () =>
              import(
                "@/views/electronicSignature/eleSignFilesManage/signFilesApplyDetailList"
              ),
            meta: {
              name: "资料申请明细",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          }
        ]
      }
    ]
  }
];
