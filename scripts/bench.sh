#!/bin/bash
set -eu
export CHROME_PATH=${CHROME_PATH:-/usr/bin/chromium}
for mode in mobile desktop; do
  flags=()
  if [ "$mode" = desktop ]; then flags+=(--preset=desktop); fi
  file=$(mktemp)
  lighthouse http://127.0.0.1:3001/ --chrome-flags='--headless --no-sandbox --disable-dev-shm-usage' --only-categories=performance,accessibility,seo --quiet --output=json --output-path="$file" "${flags[@]}"
  node - "$file" "$1" "$mode" <<'JS'
const r=JSON.parse(require('fs').readFileSync(process.argv[2]));
if(r.runtimeError)throw Error(r.runtimeError.message);
const results={version:r.lighthouseVersion,agent:r.userAgent,mode:process.argv[4],scores:Object.fromEntries(Object.entries(r.categories).map(([k,c])=>[k,c.score])),metrics:Object.fromEntries(['largest-contentful-paint','cumulative-layout-shift','total-blocking-time','first-contentful-paint'].map(k=>[k,r.audits[k].numericValue])),issues:Object.values(r.audits).filter(a=>a.score===0).map(a=>a.id)}
console.log(results)
require('fs').writeFileSync('docs/evidence/'+process.argv[3]+'-'+process.argv[4]+'.json',JSON.stringify(results,null,2)+'\n')
JS
  rm "$file"
done
