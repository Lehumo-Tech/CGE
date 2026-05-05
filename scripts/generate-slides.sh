#!/usr/bin/env bash
# Generate 6 carousel slides using Gemini API

set -e

OUTPUT_DIR="${1:-./slides}"
PROMPT_FILE="${2:-slide-prompts.json}"
GEMINI_KEY="${GEMINI_API_KEY:-}"

if [ -z "$GEMINI_KEY" ]; then
    echo "Error: GEMINI_API_KEY not set"
    exit 1
fi

mkdir -p "$OUTPUT_DIR"

# Slide 1: Hook slide (text-to-image)
echo "Generating slide 1 (hook)..."
uv run python generate_image.py "$(jq -r '.slide1' "$PROMPT_FILE")" "$OUTPUT_DIR/slide-1.jpg"

# Slides 2-6: Use image-to-image with slide 1 as reference
for i in 2 3 4 5 6; do
    echo "Generating slide $i..."
    prompt=$(jq -r ".slide$i" "$PROMPT_FILE")
    uv run python generate_image.py "$prompt" "$OUTPUT_DIR/slide-$i.jpg" "$OUTPUT_DIR/slide-1.jpg"
done

echo "All slides generated in $OUTPUT_DIR"
