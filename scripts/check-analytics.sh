#!/usr/bin/env bash
# Fetch analytics from Upload-Post API

set -e

TOKEN="${UPLOADPOST_TOKEN:-}"
USER="${UPLOADPOST_USER:-}"

if [ -z "$TOKEN" ] || [ -z "$USER" ]; then
    echo "Error: UPLOADPOST_TOKEN and UPLOADPOST_USER must be set"
    exit 1
fi

echo "Fetching profile analytics..."
curl -s -X GET "https://api.upload-post.com/api/analytics/$USER?platforms=tiktok,instagram" \
    -H "Authorization: Apikey $TOKEN" | jq '.' > analytics-profile.json

echo "Fetching impressions breakdown..."
curl -s -X GET "https://api.upload-post.com/api/uploadposts/total-impressions/$USER?platform=tiktok&breakdown=true" \
    -H "Authorization: Apikey $TOKEN" | jq '.' > analytics-impressions.json

echo "Analytics saved to analytics-profile.json and analytics-impressions.json"
