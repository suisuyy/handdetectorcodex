export PORT=8000

python3 -m http.server $PORT &
cloudflared tunnel --url http://localhost:$PORT
