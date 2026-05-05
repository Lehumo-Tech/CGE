#!/usr/bin/env bash
# Publish carousel to TikTok and Instagram via Upload-Post API

set -e

SLIDES_DIR="${1:-./slides}"
TOKEN="${UPLOADPOST_TOKEN:-}"
USER="${UPLOADPOST_USER:-}"

if [ -z "$TOKEN" ] || [ -z "$USER" ]; then
    echo "Error: UPLOADPOST_TOKEN and UPLOADPOST_USER must be set"
    exit 1
fi

# Build the curl command with all 6 slides
ARGS=()
for i in 1 2 3 4 5 6; do
    ARGS+=(-F "photos[]=@$SLIDES_DIR/slide-$i.jpg")
done

ARGS+=(
    -F "platform[]=tiktok"
    -F "platform[]=instagram"
    -F "auto_add_music=true"
    -F "privacy_level=PUBLIC_TO_EVERYONE"
    -F "async_upload=true"
)

echo "Publishing carousel..."
RESPONSE=$(curl -s -X POST "https://api.upload-post.com/api/upload_photos" \
    -H "Authorization: Apikey $TOKEN" \
    "${ARGS[@]}")

echo "$RESPONSE" | jq '.' > post-info.json
echo "Published! Response saved to post-info.json"
echo "$RESPONSE" | jq -r '.url // .request_id'
