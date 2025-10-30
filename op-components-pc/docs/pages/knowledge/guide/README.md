---
title: 环境搭建
autoSort: 100
---

### 1、node

> 前端开发离不开Node *请自行百度安装*

- [官网地址](https://nodejs.org/zh-cn/)
- [历史版本](https://nodejs.org/dist/)

### 2、nrm

> 用于切换**npm**源地址，由于不可描述的原因，国内安装**nmp**官方包比较慢，经常会需要修改安装源。使用**nrm**更方便

#### 安装

```
npm install -g nrm
```

#### 使用

```
nrm ls # 查看所有源
nrm use taobao # 切换taobao镜像
```

### 3、nvm

> Node 版本管理工具 部分项目的**Node**使用版本较高，在某些情况下需要切换**Node**版本进行开发

#### 安装

```
sudo curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.38.0/install.sh | bash
```

#### 使用

```
nvm ls # 查看版本
nvm use v12.18.2 # 切换版本
```
