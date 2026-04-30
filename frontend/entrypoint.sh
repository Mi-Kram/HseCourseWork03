#!/bin/sh

ROOT_DIR=/usr/share/nginx/html
find $ROOT_DIR -name "*.js" -exec sed -i "s|{{API_BASE_URL}}|$API_BASE_URL|g" {} +

exec "$@"
