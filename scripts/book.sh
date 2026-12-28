#!/bin/bash
# usage: scripts/book.sh b02 [from] [to]  -> prints OCR text with "=== p.N ===" page markers
b=$1; from=${2:-1}; to=${3:-9999}
for f in /home/user/tennis/ocr/$b/*.txt; do n=$((10#$(basename $f .txt))); [ $n -ge $from ] && [ $n -le $to ] && { echo "=== p.$n ==="; cat "$f"; echo; }; done
