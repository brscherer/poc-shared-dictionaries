#!/bin/sh

set -eu

ROOT_DIR=$(cd "$(dirname "$0")/.." && pwd)
PUBLIC_DIR="$ROOT_DIR/public"
GENERATED_DIR="$ROOT_DIR/generated"
DICT_FILE="$PUBLIC_DIR/app.v1.js"
TARGET_FILE="$PUBLIC_DIR/app.v2.js"
OUTPUT_FILE="$GENERATED_DIR/app.v2.js.dcb"
MANIFEST_FILE="$GENERATED_DIR/dictionary-manifest.json"
TMP_HASH_FILE="$GENERATED_DIR/.dictionary.sha256.bin"

mkdir -p "$GENERATED_DIR"

if ! command -v brotli >/dev/null 2>&1; then
  echo "brotli is required to build the dictionary-compressed asset" >&2
  exit 1
fi

if ! command -v openssl >/dev/null 2>&1; then
  echo "openssl is required to compute the dictionary hash" >&2
  exit 1
fi

openssl dgst -sha256 -binary "$DICT_FILE" > "$TMP_HASH_FILE"
DICT_HASH_BASE64=$(openssl base64 -A -in "$TMP_HASH_FILE")

printf '\377DCB' > "$OUTPUT_FILE"
cat "$TMP_HASH_FILE" >> "$OUTPUT_FILE"
brotli --stdout -D "$DICT_FILE" "$TARGET_FILE" >> "$OUTPUT_FILE"

cat > "$MANIFEST_FILE" <<EOF
{
  "dictionaryPath": "/app.v1.js",
  "targetPath": "/app.v2.js",
  "dictionaryId": "app-v1-demo",
  "dictionaryHashBase64": "$DICT_HASH_BASE64",
  "dictionaryHashHeader": ":$DICT_HASH_BASE64:",
  "generatedEncoding": "dcb",
  "generatedFile": "generated/app.v2.js.dcb"
}
EOF

rm -f "$TMP_HASH_FILE"

echo "Built $OUTPUT_FILE"
echo "Dictionary hash header: :$DICT_HASH_BASE64:"
