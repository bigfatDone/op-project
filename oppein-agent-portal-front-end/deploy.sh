#!/usr/bin/env bash
time=$(date "+%Y%m%d-%H%M%S")
project_name=oppein-agent-portal
registry=harbor.oppein.com/opyx
#registry_username=yxxxh
#registry=ccr.ccs.tencentyun.com/opyx
#registry_username=100028466899

#docker build
echo "build ${project_name} starting!"
docker build -f ./Dockerfile . -t ${registry}/${project_name}:latest -t ${registry}/${project_name}:${time}
#docker build -f ./Dockerfile . -t opyx/demo-vite:v1.0.1
#docker tag opyx/demo-vite:v1.0.1 harbor.oppein.com/opyx/demo-vite:v1.0.1
echo "build ${project_name} success!!"

#docker login
#echo "login [${registry}] for [${registry_username}]"
#docker login ${registry} --username ${registry_username}

#docker image push
echo "push ${project_name} starting!"
docker image push ${registry}/${project_name}:latest
docker image push ${registry}/${project_name}:${time}
echo "push ${project_name} success!!"
exit 1
