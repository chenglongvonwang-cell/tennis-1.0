#!/bin/bash
k=$1
for bid in b10 b03 b04 b12 b11 b16 b09 b07 b08 b15 b05 b13 b14; do
  path=$(grep "^$bid|" /home/user/tennis/books/index.txt | cut -d'|' -f2)
  python3 /home/user/tennis/scripts/ocr.py "$bid" "$path" 0 9999 $k 2 2>/dev/null
done
echo done$k
