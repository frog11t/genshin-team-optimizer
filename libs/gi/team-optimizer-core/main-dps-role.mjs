// Team ranking requires the chosen character to lead measured personal damage,
// using whole-fight per-character means for both team objectives.
export function mainDpsStatus(carry,members,simulation){
 if(!Array.isArray(members)||members.length!==4||new Set(members).size!==4||!members.includes(carry))return 'missing'
 const rows=simulation?.memberDps
 const values=members.map(k=>rows&&Object.hasOwn(rows,k)?rows[k]:null)
 if(values.some(x=>!Number.isFinite(x)||x<0))return 'missing'
 const highest=Math.max(...values), personal=values[members.indexOf(carry)]
 if(highest<=0)return 'missing'
 return personal>0&&personal>=highest-Math.max(1e-6,highest*1e-10)?'main':'other'
}

