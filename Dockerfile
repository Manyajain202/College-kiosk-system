FROM node:20-slim

# Install Chromium + Xvfb (virtual display so whatsapp-web.js headless:false works on cloud Linux)
RUN apt-get update && apt-get install -y \
    chromium \
    xvfb \
    fonts-liberation \
    libnss3 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    --no-install-recommends && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

# Copy backend dependencies & install cleanly
COPY backend/package*.json ./backend/
RUN cd backend && npm install --omit=dev

# Copy backend code, built frontend (dist/), and APK download
COPY backend/ ./backend/
COPY dist/ ./dist/
COPY BMS-Desk.apk ./BMS-Desk.apk

WORKDIR /app/backend
EXPOSE 5000

CMD ["sh", "-c", "rm -f /tmp/.X99-lock && xvfb-run -a --server-args='-screen 0 1280x800x24' node server.js"]
