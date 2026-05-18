#!/bin/sh

echo update API_BASE_URL to $API_BASE_URL

ROOT_DIR=/usr/share/nginx/html
find $ROOT_DIR -name "config.js" -exec sed -i 's|\(API_BASE_URL:[[:space:]]*"\)[^"]*"|\1'"$API_BASE_URL"'"|g' {} +

exec "$@"
