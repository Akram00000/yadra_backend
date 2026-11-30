# One image: builds the public site and the admin dashboard, then serves both from Flask.
FROM node:20-alpine AS web
WORKDIR /app
COPY frontend/package*.json frontend/
RUN cd frontend && npm ci
COPY dashboard/package*.json dashboard/
RUN cd dashboard && npm ci
COPY frontend frontend
COPY dashboard dashboard
RUN cd frontend && npm run build && cd ../dashboard && npm run build

FROM python:3.12-slim
WORKDIR /app/backend
ENV PYTHONUNBUFFERED=1 PORT=7860
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend .
COPY --from=web /app/frontend/dist /app/frontend/dist
COPY --from=web /app/dashboard/dist /app/dashboard/dist
# Hosts such as Hugging Face Spaces run containers as a non-root user.
RUN useradd -m app && chown -R app /app
USER app
EXPOSE 7860
CMD gunicorn --bind 0.0.0.0:${PORT} --workers 1 --threads 4 run:app
