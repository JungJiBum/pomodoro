# Pomodoro

FastAPI 기반의 작은 웹 포모도로 타이머입니다. 컨테이너로 실행하도록 구성되어 있습니다.

## Run

Docker Desktop을 먼저 켠 뒤 실행합니다.

```bash
docker compose up --build
```

브라우저에서 엽니다.

```text
http://localhost:8080
```

상태 확인:

```text
http://localhost:8080/health
```

## Structure

```text
app/
  main.py
  static/
    index.html
    styles.css
    app.js
Dockerfile
compose.yaml
requirements.txt
```

현재 버전은 집중 타이머와 휴식 타이머만 있는 단순한 원형 타이머입니다. 집중/휴식 시간은 화면에서 분 단위로 바꿀 수 있고, 시간이 끝나면 화면 알림과 짧은 알림음이 나옵니다.
