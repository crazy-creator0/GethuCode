FROM python:3.12-slim
WORKDIR /shop
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY *.py products.json ./
COPY static static
RUN useradd --create-home kavi && mkdir /data && chown kavi /data
USER kavi
ENV SHOP_DB=/data/shop.db
EXPOSE 8000
CMD ["python", "-m", "uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
