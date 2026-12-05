#!/bin/bash
#

# Build the docker image
docker build -f docker/Dockerfile -t local/airdrome:latest . || exit "error docker build"

# Build the docker container
docker stop airdrome
docker rm airdrome
docker network create --subnet=172.25.0.0/24 darkstar
docker run -d \
  --name=airdrome \
  --restart=always \
  --network=darkstar \
  -p 4321:80 \
  -v /data:/root \
  local/airdrome:latest || exit "error run airdrome"


