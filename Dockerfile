FROM oven/bun:1.1.0

ENV PORT 8080

WORKDIR /usr/src/app

COPY package.json bun.lockb* ./
ADD VERSION .

RUN bun install

COPY . .

EXPOSE 8080
CMD [ "bun", "run", "deploy" ]
