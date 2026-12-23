// On-field Lunar-Bloom, not Columbina's off-field build in another carry team.
// These are KQM's two explicit Aino / Shinobu teams. The sim computes actual
// Verdant Dew, aura/cores, energy, and personal damage for the imported account.
const source='https://keqingmains.com/q/columbina-quickguide/#Lunar-Bloom';
const dendroOptions=['Lauma','Collei'];
const makeMembers=dendro=>['Columbina',dendro,'KukiShinobu','Aino'];
const when=(who,button,actions=button)=>'if .'+who+'.'+button+'.ready { '+who+' '+actions+'; } ';
const charge='if .dew>0 { columbina charge,dash; } else { columbina attack:2; } ';
// A short first circle can end before her 17 s Skill cooldown. Waiting in
// real frames (rather than queuing delay for the next action) lets the second
// circle reopen the field instead of silently substituting ordinary attacks.
const reload='if i>0 { '+[60,90,120,90]
 .map(frames=>'if !.columbina.skill.ready { wait('+frames+'); } ').join('')+'} ';
export function columbinaCarryRosters(){
 return dendroOptions.map(dendro=>({members:makeMembers(dendro),role:'main',source}));
}
export function columbinaCarryRotations(inventory,members){
 if(!Array.isArray(members)||members.length!==4||members[0]!=='Columbina'||new Set(members).size!==4)return [];
 const dendro=dendroOptions.find(d=>makeMembers(d).every(k=>members.includes(k)));
 if(!dendro||Array.isArray(inventory?.characters)&&members.some(k=>!inventory.characters.some(c=>c?.key===k)))return [];
 return [6,4].map(count=>{
  const heal=when('kuki','skill','skill,dash,attack');
  const aino=when('aino','burst')+when('aino','skill');
  const columbinaQ=when('columbina','burst');
  const window=dendro==='Lauma'
   ?'if i==0 { lauma attack; } '+when('columbina','skill')+columbinaQ+
      'if .lauma.skill.ready { if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } } '+when('lauma','burst')+heal+aino
   :when('columbina','skill')+columbinaQ+heal+when('collei','skill')+when('collei','burst')+aino;
  return {
   id:'generated-columbina-bloom-'+dendro.toLowerCase()+'-'+count,
   label:'Коломбина: до '+count+' окон лунной бутонизации',
   kind:'generated',carryRole:'main',source,members:makeMembers(dendro),
   active:dendro==='Lauma'?'lauma':'columbina',distance:2.4,
   body:reload+window+'columbina attack; '+charge.repeat(count)+'delay(35); ',
   instructions:'Коломбина остаётся на поле. Заряженная атака с рывком при наличии Росы; без Росы обычные атаки. Перед новым кругом дождись E; ульта по готовности.',
   steps:[{character:'Columbina',actions:'E (дождаться отката), Q по готовности'},
    ...((dendro==='Lauma'?['Lauma','KukiShinobu']:['KukiShinobu','Collei']).map(character=>({character,actions:character==='Lauma'?'N1 на старте; hE с Росой, Q по готовности':'E, подготовка реакции'}))),
    {character:'Aino',actions:'Q, E по готовности'},{character:'Columbina',actions:'До '+count+' окон: C + рывок с Росой, иначе N2'}],
  };
 });
}
export function columbinaMainGear(members){
 if(members?.[0]!=='Columbina')return undefined;
 return {softMains:true,contextualWeapon:true,
  weights:{hp_:1.11,critRate_:1.84,critDMG_:1.08,eleMas:.35,enerRech_:.58},
  sets:['NightOfTheSkysUnveiling','AubadeOfMorningstarAndMoon','SilkenMoonsSerenade'],
  weapons:['NocturnesCurtainCall','ReliquaryOfTruth','SurfsUp','TomeOfTheEternalFlow','NightweaversLookingGlass','DawningFrost','TheWidsith','BlackmarrowLantern','AshGravenDrinkingHorn','PrototypeAmber','SacrificialJade'],
  mainStats:{sands:['hp_','eleMas','enerRech_'],goblet:['hp_','hydro_dmg_'],circlet:['critRate_','critDMG_','hp_']},
 };
}
