# ใช้ Node LTS image
FROM node:20-alpine

# ตั้ง working directory
WORKDIR /app

# คัดลอก package.json และ package-lock.json
COPY package*.json ./

# ติดตั้ง dependencies
RUN npm install

# คัดลอก source code ทั้งหมด
COPY . .

# build สำหรับ production (optional)
# RUN npm run build

# expose port ของ Vite dev server
EXPOSE 5173

# command รัน Vite dev server
CMD ["npm", "run", "dev", "--", "--host"]
