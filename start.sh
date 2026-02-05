#!/bin/bash

echo "Starting SmartGov..."
echo ""

docker-compose down > /dev/null 2>&1
docker-compose up -d

if [ $? -eq 0 ]; then
    echo ""
    echo "SmartGov is running!"
    echo "Frontend: http://localhost"
    echo "Backend:  http://localhost:5000"
    echo ""
    echo "Press Ctrl+C to stop logs"
    docker-compose logs -f
else
    echo "ERROR: Failed to start. Is Docker running?"
    exit 1
fi
