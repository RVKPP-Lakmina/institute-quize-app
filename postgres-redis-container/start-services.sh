#!/bin/sh

# Start Redis in background
redis-server --daemonize yes --port 6379 --bind 0.0.0.0

# Start PostgreSQL
exec docker-entrypoint.sh postgres
