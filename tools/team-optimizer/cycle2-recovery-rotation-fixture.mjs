// Synthetic upper-energy fixture for reproducible source verification only.
export function fixture(members,cons={}){
 const slots=['flower','plume','sands','goblet','circlet']
 const specs={
  Danica:['FavoniusGreatsword','DisenchantmentInDeepShadow',['hp','atk','enerRech_','atk_','critRate_']],
  YaeMiko:['TheWidsith','GoldenTroupe',['hp','atk','atk_','atk_','critRate_']],
  Odette:['FavoniusSword','HeartOfTheFurnace',['hp','atk','atk_','atk_','critRate_']],
  Alyosha:['FavoniusLance','NoblesseOblige',['hp','atk','enerRech_','hp_','critRate_']],
  TravelerCryo:['ExaiphanesBlade','DisenchantmentInDeepShadow',['hp','atk','enerRech_','atk_','critRate_']]
 }
 const inventory={
  characters:members.map(key=>({key,level:90,ascension:6,constellation:cons[key]??0,talent:{auto:9,skill:9,burst:9}})),
  weapons:members.map((location,i)=>({id:'w'+i,key:specs[location][0],location,level:90,ascension:6,refinement:5})),
  artifacts:members.flatMap((location,i)=>slots.map((slotKey,j)=>({id:'a'+i+j,location,slotKey,setKey:specs[location][1],rarity:5,level:20,mainStatKey:specs[location][2][j],substats:[{key:'critDMG_',value:15.5},...(specs[location][2][j]!=='enerRech_'?[{key:'enerRech_',value:18.0}]:[])]})))
 }
 const loadout=Object.fromEntries(members.map((key,i)=>[key,{weaponId:'w'+i,artifactIds:slots.map((_,j)=>'a'+i+j)}]))
 return {inventory,loadout,members}
}
