#!/usr/bin/env bash
time=$(date "+%Y%m%d-%H%M%S")
project_name=oppein-agent-portal
registry=harbor.oppein.com/opyx
#registry_username=yxxxh
#registry=ccr.ccs.tencentyun.com/opyx
#registry_username=100028466899

#docker build
echo "build and push ${project_name} starting!"
#docker buildx rm multi-platform
docker buildx create --use --name multi-platform --driver docker-container
#--push 参数是必须的，因为 Docker 目前不支持在本地存储多平台镜像
docker buildx build --platform linux/amd64 --builder multi-platform -f ./Dockerfile -t ${registry}/${project_name}:latest -t ${registry}/${project_name}:${time} . --push
echo "build and push ${project_name} success!!"
exit 1
