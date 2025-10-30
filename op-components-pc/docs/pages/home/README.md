---
title: 介绍
autoSort: 100
---

该vuepress文档库主要存放各个部门的组件库使用文档，提供的demo预览方式（除uni-component外）。让产品和开发都能直观便捷地看到我们已有可服用的组件库

组件库的开发建议都在[公共组件库](https://gitlab.oppein.com/Front-End-Team-MIMD/op-components-pc)下开发，项目详细说明可以参考以下文档：

1、[统一组件库介绍](https://library.oppein.com/f/01e6bb5fe9444b04afc2/)

2、[基于uni-app架构的uni-compoent组件库](https://library.oppein.com/f/ad7eb26ad6a6440ab19e/)

对此项目有架构上的需求，请在gitlab上提[issue](https://gitlab.oppein.com/Front-End-Team-MIMD/op-components-pc/issues)，确认开发后，会由平台开发组新建tapd，并且会把tapd链接贴在响应的issue上；

## 分支管理

所有开发或者bug修复的分支都要通过gitlab的issue创建，issue要说明本次开发的功能点，开发负责人确定开发排期后，在tapd新建一个需求/任务，并把tapd链接贴到issue；

develop: 主开发分支

master：仓库主版本发布分支，最稳定的版本，只能在这个分支上构建主版本和rc版本

document: 分档分支，此分支会自动触发jenkins文档发布

feature_<package_selector>_xxx：子仓库开发分支

bug_<package_selector>_xxx: 主版本bug修复分支
