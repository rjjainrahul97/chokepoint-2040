#!/bin/sh
# Runs about 25,000 balance games in 4 parallel shards (about 2 minutes each), then prints the report.
# Usage: sh board/tools/run-sim.sh [games per shard, default 6272]
set -e
N=${1:-6272}; D=$(mktemp -d); here=$(dirname "$0")
node "$here/../build.mjs" "$D/index.html" >/dev/null
python3 -c "import re,sys; s=open(sys.argv[1]).read(); open(sys.argv[2],'w').write(re.findall(r'<script>([\s\S]*?)</script>',s)[-1])" "$D/index.html" "$D/board.js"
for i in 0 1 2 3; do BOARD_JS="$D/board.js" node "$here/run-sim.cjs" "$N" "$D/sh$i.json" $((i*N)) > "$D/sh$i.log" 2>&1 & done
wait
cat "$D"/sh*.log
python3 "$here/analyse.py" "$D/sh*.json"
echo "raw results: $D"
