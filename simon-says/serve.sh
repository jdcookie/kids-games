#!/bin/bash

# Get local IP address
IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "localhost")
PORT=8000

echo "🎮 Simon Says Game Server"
echo "========================="
echo ""
echo "Local:   http://localhost:$PORT"
echo "Network: http://$IP:$PORT"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

python3 -m http.server $PORT --bind 0.0.0.0
