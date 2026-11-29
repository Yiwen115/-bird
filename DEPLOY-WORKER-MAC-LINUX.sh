#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/worker"
npx wrangler login
npx wrangler deploy
