import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8'),base='public/hem47/'
const result=read('tools/demo.html').replace('/*RENDER*/',read(base+'renderer.mjs').replaceAll('export ','')).replace('/*MANIFEST*/',JSON.stringify(JSON.parse(read(base+'manifest.json')))).replace('/*ATLAS*/',fs.readFileSync(base+'atlas.png').toString('base64'))
new Function(result.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('Hem47-Mix.html',result)
