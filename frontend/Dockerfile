# Eventify frontend — Next.js 5 SSR on Node 10 (as in 2018).
FROM node:10-buster

# Debian buster is archived
RUN sed -i 's|deb.debian.org|archive.debian.org|g; s|security.debian.org|archive.debian.org|g; /buster-updates/d' /etc/apt/sources.list

WORKDIR /app

COPY package.json yarn.lock ./
COPY tools/scripts ./tools/scripts
# upath@1.0.2 declares node <=9 in engines but works on 10
RUN yarn install --frozen-lockfile --ignore-engines --network-timeout 600000

COPY . ./

# Build-time: public origin of the site (baked into the client bundle)
ARG SITE_ORIGIN=http://localhost:53000
ENV SITE_ORIGIN=${SITE_ORIGIN} \
    API_URL=${SITE_ORIGIN}/api \
    BUILD_TARGET=prod \
    NODE_ENV=production

RUN yarn build

ENV PORT=3000
EXPOSE 3000
CMD ["node", "server"]
