// フリック7 コイン単価ランキングの表をパースする。
// 行は <tr ...><td class="rank num">順位</td><td class="lbl">[<a>]機種名[</a>][<i>実践値</i>]<span class="rel">タイプ・メーカー・年月</span></td>…
const fs=require('fs');
const dec=(s)=>s.replace(/&amp;amp;/g,'&').replace(/&amp;/g,'&').replace(/&#x27;|&#039;/g,"'").replace(/&quot;/g,'"').replace(/<[^>]+>/g,'').trim();
const s=fs.readFileSync('f1.html','utf8');
const rows=s.match(/<tr[^>]*>\s*<td class="rank num">[\s\S]*?<\/tr>/g)||[];
const out=[];
for(const r of rows){
  const lbl=r.match(/<td class="lbl">([\s\S]*?)<\/td>/); if(!lbl) continue;
  const rel=lbl[1].match(/<span class="rel">([^<]*)<\/span>/); if(!rel) continue;
  const name=dec(lbl[1].replace(/<i[^>]*>[\s\S]*?<\/i>/g,'').replace(/<span class="rel">[\s\S]*?<\/span>/,''));
  const nums=[...r.matchAll(/<td class="num[^"]*">([^<]*)<\/td>/g)].map((m)=>dec(m[1]));
  if(!name||nums.length<3) continue;            // nums = コイン単価・コイン持ち・純増（順位の td は class="rank num" なので拾わない）
  const [type,maker,ym]=dec(rel[1]).split('・');
  out.push({name,type,maker,ym,cu:nums[0],cm:nums[1],jz:nums[2]});
}
fs.writeFileSync('f7.json',JSON.stringify(out,null,1));
console.log(out.length);
console.log(out.slice(0,2));
