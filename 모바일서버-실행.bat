@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo  [한줄 일기] 모바일 접속용 로컬 서버를 시작합니다.
echo  같은 Wi-Fi에 연결된 휴대폰에서 아래 주소로 접속하세요.
echo.
echo  http://192.168.0.9:8000
echo  (IP가 바뀌면 ipconfig 에서 IPv4 주소를 확인하세요)
echo.
echo  종료하려면 이 창을 닫거나 Ctrl+C 를 누르세요.
echo.
python -m http.server 8000 --bind 0.0.0.0