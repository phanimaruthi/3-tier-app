FROM python:3.13-slim

WORKDIR /app

COPY . .

RUN pip install -r requirements.txt

EXPOSE 8000

CMD ["sh", "-c", "python init_db.py && gunicorn --bind 0.0.0.0:8000 run:app"]
