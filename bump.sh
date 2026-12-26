#!/bin/sh
# Da lanciare prima di ogni push: cambia la versione così i telefoni scaricano i file nuovi.
V=$(date +%s)
sed -i -E "s/(styles\.css|app\.js|config\.js)\?v=[0-9]+/\1?v=$V/g" index.html
echo "{\"v\":\"$V\"}" > version.json
echo "versione $V"
