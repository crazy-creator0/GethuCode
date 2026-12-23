FROM node:26-slim
WORKDIR /shop
COPY package*.json ./
RUN npm install --omit=dev
COPY *.js products.json ./
COPY static static
RUN mkdir /data && chown node /data
USER node
ENV NODE_ENV=production SHOP_DB=/data/shop.db
EXPOSE 8000
CMD ["node", "app.js"]
