FROM oven/bun:1.1.0

RUN apt-get update \
    && apt-get install -y git \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /workspaces/hackerAPI
