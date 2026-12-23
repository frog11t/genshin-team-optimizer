// Curated rotation templates only. Inventory/gear/stats always come from the invoking account.
// Public sources describe rotations, not benchmark DPS. Sandrone profiles are experimental.
import {flinsCarryProfiles} from './flins-carry-profiles.mjs'
export const rotationProfiles = [
  ...flinsCarryProfiles,
  {
    "id": "nefer-two-swaps",
    "label": "Два выхода Сахарозы, Q Коломбины через круг",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "Sucrose"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/lauma-quickguide/#Teams",
    "body": "columbina skill,attack; if .sucrose.skill.ready {sucrose skill,dash;} lauma attack; if .lauma.burst.ready {lauma burst;} if .dew>0 {lauma skill[hold=1];} else {lauma skill;} if phase==0 { if .columbina.burst.ready {columbina burst;} } columbina attack; if .sucrose.skill.ready {sucrose skill,dash;} else {if .sucrose.burst.ready {sucrose burst;} else {sucrose attack;} } nefer skill,charge,dash,charge,dash,charge,dash,skill,charge,dash,charge,dash,charge; if phase==1 {if .nefer.burst.ready {nefer burst;}}  phase=1-phase; delay(18);",
    "description": "Два выхода Сахарозы, Q Коломбины через круг",
    "instructions": "Коломбина E N1 → Сахароза E + рывок → Лаума N1, Q при готовности, удержание E при наличии Росы → Коломбина Q через круг, N1 → Сахароза E + рывок (иначе Q или N1) → Нефер E, три заряженные, E, ещё три заряженные. Q Нефер в конце чётного круга при готовности."
  },
  {
    "id": "nefer-hydro-late",
    "label": "Позднее рассеивание Гидро",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "Sucrose"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/lauma-quickguide/#Teams",
    "body": "columbina skill,attack; lauma attack; if .lauma.burst.ready {lauma burst;} if .dew>0 {lauma skill[hold=1];} else {lauma skill;} if phase==0 { if .columbina.burst.ready {columbina burst;} } columbina attack:2; sucrose attack; if .sucrose.skill.ready {sucrose skill,dash;} else {if .sucrose.burst.ready {sucrose burst;} else {sucrose attack;} } nefer skill,charge,dash,charge,dash,charge,dash,skill,charge,dash,charge,dash,charge; if phase==1 {if .nefer.burst.ready {nefer burst;}}  phase=1-phase; delay(18);",
    "description": "Позднее рассеивание Гидро",
    "instructions": "Коломбина E N1 → Лаума N1 Q E → Коломбина Q через круг и две обычные атаки → Сахароза N1 E → Нефер: E и три заряженные дважды, Q через круг."
  },
  {
    "id": "nefer-simple",
    "label": "Простая ротация: Сахароза перед Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "Sucrose"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/lauma-quickguide/#Teams",
    "body": "columbina skill; if .columbina.burst.ready {columbina burst;} lauma attack; if .lauma.burst.ready {lauma burst;} if .dew>0 {lauma skill[hold=1];} else {lauma skill;} sucrose attack,skill; nefer skill,charge,dash,charge,dash,charge,dash,skill,charge,dash,charge,dash,charge; if phase==1 {if .nefer.burst.ready {nefer burst;}}  phase=1-phase; delay(18);",
    "description": "Простая ротация: Сахароза перед Нефер",
    "instructions": "Коломбина E и Q при готовности → Лаума N1, Q и E → Сахароза N1 E → Нефер: два окна E по три заряженные. В конце каждого второго круга Q, если готова."
  },
  {
    "id": "nefer-flex-1",
    "label": "Два окна заряженных Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "Fischl"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/nefer-quickguide/",
    "body": "columbina skill; lauma attack; if .lauma.energy>=60 { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } if .columbina.energy>=60 { columbina burst; } if phase==0 { fischl skill; } else { if .fischl.energy>=60 { fischl burst; } else { fischl skill; } } nefer skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150],dash,skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150]; if phase==1 { if .nefer.energy>=60 { nefer burst; } } phase=1-phase; delay(18);",
    "description": "Базовый профиль отряда: два окна E и заряженных атак Нефер. Предпочтение комплектов проверяется отдельно."
  },
  {
    "id": "nefer-flex-2",
    "label": "Два окна заряженных Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "Sucrose"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/nefer-quickguide/",
    "body": "columbina skill; if .columbina.energy>=60 { columbina burst; } lauma attack; if .lauma.energy>=60 { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } sucrose attack,skill; nefer skill,charge,dash,charge,dash,charge,dash,skill,charge,dash,charge,dash,charge; if phase==1 { if .nefer.energy>=60 { nefer burst; } } phase=1-phase; delay(18);",
    "description": "Базовый профиль отряда: два окна E и заряженных атак Нефер. Предпочтение комплектов проверяется отдельно."
  },
  {
    "id": "nefer-flex-3",
    "label": "Два окна заряженных Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "YaeMiko"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/nefer-quickguide/",
    "body": "columbina skill; lauma attack; if .lauma.energy>=60 { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } if .columbina.energy>=60 { columbina burst; } yaemiko skill:3; nefer skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150],dash,skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150]; if phase==1 { if .nefer.energy>=60 { nefer burst; } } phase=1-phase; delay(18);",
    "description": "Базовый профиль отряда: два окна E и заряженных атак Нефер. Предпочтение комплектов проверяется отдельно."
  },
  {
    "id": "nefer-flex-4",
    "label": "Два окна заряженных Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "KukiShinobu"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/nefer-quickguide/",
    "body": "columbina skill; lauma attack; if .lauma.energy>=60 { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } if .columbina.energy>=60 { columbina burst; } kuki skill; nefer skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150],dash,skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150]; if phase==1 { if .nefer.energy>=60 { nefer burst; } } phase=1-phase; delay(18);",
    "description": "Базовый профиль отряда: два окна E и заряженных атак Нефер. Предпочтение комплектов проверяется отдельно."
  },
  {
    "id": "nefer-flex-5",
    "label": "Два окна заряженных Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "Vodyanitsa"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/nefer-quickguide/",
    "body": "columbina skill; lauma attack; if .lauma.energy>=60 { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } if .columbina.energy>=60 { columbina burst; } vodyanitsa skill; nefer skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150],dash,skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150]; if phase==1 { if .nefer.energy>=60 { nefer burst; } } phase=1-phase; delay(18);",
    "description": "Базовый профиль отряда: два окна E и заряженных атак Нефер. Предпочтение комплектов проверяется отдельно."
  },
  {
    "id": "nefer-flex-6",
    "label": "Два окна заряженных Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "KaedeharaKazuha"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/nefer-quickguide/",
    "body": "columbina skill; lauma attack; if .lauma.energy>=60 { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } if .columbina.energy>=60 { columbina burst; } kazuha skill,high_plunge; if .kazuha.energy>=60 { kazuha burst; } nefer skill,charge,dash,charge,dash,charge,dash,skill,charge,dash,charge,dash,charge; if phase==1 { if .nefer.energy>=60 { nefer burst; } } phase=1-phase; delay(18);",
    "description": "Базовый профиль отряда: два окна E и заряженных атак Нефер. Предпочтение комплектов проверяется отдельно."
  },
  {
    "id": "nefer-flex-7",
    "label": "Два окна заряженных Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "Baizhu"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/nefer-quickguide/",
    "body": "columbina skill; lauma attack; if .lauma.energy>=60 { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } if .columbina.energy>=60 { columbina burst; } baizhu skill; if .baizhu.energy>=80 { baizhu burst; } nefer skill,charge,dash,charge,dash,charge,dash,skill,charge,dash,charge,dash,charge; if phase==1 { if .nefer.energy>=60 { nefer burst; } } phase=1-phase; delay(18);",
    "description": "Базовый профиль отряда: два окна E и заряженных атак Нефер. Предпочтение комплектов проверяется отдельно."
  },
  {
    "id": "nefer-flex-8",
    "label": "Два окна заряженных Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "Nicole"
    ],
    "active": "columbina",
    "source": "https://keqingmains.com/q/nefer-quickguide/",
    "body": "nicole skill; columbina skill; lauma attack; if .lauma.energy>=60 { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } if .columbina.energy>=60 { columbina burst; }  nefer skill,charge,dash,charge,dash,charge,dash,skill,charge,dash,charge,dash,charge; if phase==1 { if .nefer.energy>=60 { nefer burst; } } phase=1-phase; delay(18);",
    "description": "Базовый профиль отряда: два окна E и заряженных атак Нефер. Предпочтение комплектов проверяется отдельно."
  },
  {
    "id": "nefer-flex-9",
    "label": "Два окна заряженных Нефер",
    "members": [
      "Nefer",
      "Lauma",
      "Aino",
      "Sucrose"
    ],
    "active": "nefer",
    "source": "https://keqingmains.com/q/nefer-quickguide/",
    "body": "aino skill; if .aino.energy>=50 { aino burst; } lauma attack; if .lauma.energy>=60 { lauma burst; } if .dew>0 { lauma skill[hold=1]; } else { lauma skill; } sucrose attack,skill; nefer skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150],dash,skill,charge[hold=150],dash,charge[hold=150],dash,charge[hold=150]; if phase==1 { if .nefer.energy>=60 { nefer burst; } } phase=1-phase; delay(18);",
    "description": "Базовый профиль отряда: два окна E и заряженных атак Нефер. Предпочтение комплектов проверяется отдельно."
  },
  {
    "id": "mav-1",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Nicole",
      "Sucrose",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; nicole skill; if .nicole.burst.ready { nicole burst; } sucrose attack,skill,dash; citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-2",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Bennett",
      "Sucrose",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } sucrose attack,skill,dash; citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(39); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-3",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Nicole",
      "Sucrose",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; nicole skill; if .nicole.burst.ready { nicole burst; } sucrose attack,skill,dash; citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; mavuika jump; mavuika charge,charge:7,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(19); delay(15);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-4",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Bennett",
      "Sucrose",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } sucrose attack,skill,dash; citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-5",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Bennett",
      "Xilonen",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; xilonen skill,attack:2;  bennett skill; if .bennett.burst.ready { bennett burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-01",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Chevreuse",
      "Ororon"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } if .chevreuse.burst.ready { chevreuse burst; } chevreuse skill[hold=1]; ororon skill; if .ororon.burst.ready { ororon burst; } if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:2,charge[final=1],dash,charge:3,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-02",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Columbina",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; columbina skill; if .columbina.burst.ready { columbina burst; } if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:2,charge[final=1],dash,charge:3,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-03",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Escoffier",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; escoffier skill; if .escoffier.burst.ready { escoffier burst; } if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge,charge,charge[final=1],dash,charge:2,charge[final=1],dash,charge:2,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-04",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Bennett",
      "Furina",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } if .furina.burst.ready { furina burst; } furina skill,attack; citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(24); mavuika charge,charge:2,charge[final=1]; delay(3); mavuika dash[charge_cancel=1], charge[final=1]; delay(3); mavuika dash[charge_cancel=1], charge[final=1]; delay(3); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-05",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Bennett",
      "Iansan",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; iansan skill,attack; if .iansan.burst.ready { iansan burst; } bennett skill; if .bennett.burst.ready { bennett burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-06",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Iansan",
      "Xiangling"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } iansan skill,attack; if .iansan.burst.ready { iansan burst; } xiangling skill; if .xiangling.burst.ready { xiangling burst; } if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:4,charge[final=1],dash,charge:2,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-07",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Bennett",
      "KaedeharaKazuha",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } kazuha skill,high_plunge;  citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-08",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Kaeya",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } kaeya skill; if .kaeya.burst.ready { kaeya burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:2,charge[final=1],dash,charge:3,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(19); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-09",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Mona",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mona.burst.ready { mona burst; } mona skill; if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:2,charge[final=1],dash,charge:3,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-10",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Bennett",
      "Nicole",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } nicole skill; if .nicole.burst.ready { nicole burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-11",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Odette",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } odette skill; if .odette.burst.ready { odette burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; mavuika jump; mavuika charge,charge:7,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-12",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Rosaria",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; rosaria skill; if .rosaria.burst.ready { rosaria burst; } if .mavuika.fightingspirit>=100 { mavuika burst; mavuika jump; mavuika charge,charge:7,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-14",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Vodyanitsa",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } vodyanitsa skill; if .vodyanitsa.burst.ready { vodyanitsa burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:2,charge[final=1],dash,charge:3,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-16",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Xilonen",
      "Furina"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } xilonen skill,attack:2;  if .furina.burst.ready { furina burst; } furina skill,attack; if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:2,charge[final=1],dash,charge:3,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-17",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Xilonen",
      "Xiangling"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } xilonen skill,attack:2;  xiangling skill; if .xiangling.burst.ready { xiangling burst; } if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:4,charge[final=1],dash,charge:2,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-18",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Bennett",
      "Xilonen",
      "Yelan"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } yelan skill; if .yelan.burst.ready { yelan burst; } xilonen skill,attack:2;  if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-19",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Yelan",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } yelan skill; if .yelan.burst.ready { yelan burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:2,charge[final=1],dash,charge:3,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-20",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Iansan",
      "Chevreuse",
      "Fischl"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; iansan skill,attack; if .iansan.burst.ready { iansan burst; } if .chevreuse.burst.ready { chevreuse burst; } chevreuse skill[hold=1]; if .fischl.skill.ready { fischl skill; } else { if .fischl.burst.ready { fischl burst; } } if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; mavuika charge,charge:2,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-21",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Iansan",
      "Sucrose",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; iansan skill,attack; if .iansan.burst.ready { iansan burst; } sucrose attack,skill,dash; citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; mavuika charge,charge:2,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-22",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Iansan",
      "Xilonen",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; iansan skill,attack; if .iansan.burst.ready { iansan burst; } xilonen skill,attack:2;  citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; mavuika charge,charge:2,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-24",
    "label": "Комбо мотоцикла: кикфлип",
    "members": [
      "Mavuika",
      "Nicole",
      "Xilonen",
      "Citlali"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; xilonen skill,attack:2;  nicole skill; if .nicole.burst.ready { nicole burst; } citlali skill; if .citlali.burst.ready { citlali burst; } citlali attack; if .mavuika.fightingspirit>=100 { mavuika burst; delay(45); mavuika charge, dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; delay(8); mavuika dash[charge_cancel=1], charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); delay(45);",
    "description": "Комбо мотоцикла: кикфлип",
    "distance": 2.4
  },
  {
    "id": "mav-more-25",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Sucrose",
      "Rosaria"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } sucrose attack,skill; if .sucrose.burst.ready { sucrose burst; } rosaria skill; if .rosaria.burst.ready { rosaria burst; } if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:2,charge[final=1],dash,charge:3,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "mav-more-26",
    "label": "Комбо мотоцикла без кикфлипа",
    "members": [
      "Mavuika",
      "Bennett",
      "Chevreuse",
      "Fischl"
    ],
    "active": "mavuika",
    "source": "https://keqingmains.com/q/mavuika-quickguide/",
    "body": "mavuika skill; bennett skill; if .bennett.burst.ready { bennett burst; } if .chevreuse.burst.ready { chevreuse burst; } chevreuse skill[hold=1]; if .fischl.skill.ready { fischl skill; } else { if .fischl.burst.ready { fischl burst; } } if .mavuika.fightingspirit>=100 { mavuika burst; mavuika charge,charge:2,charge[final=1],dash,charge:3,charge[final=1]; } else { mavuika skill[recast=1], attack:3; } delay(34); if .bennett.skill.ready { bennett skill; } delay(45);",
    "description": "Комбо мотоцикла без кикфлипа",
    "distance": 2.4
  },
  {
    "id": "skirk-dual-window-no-n3",
    "label": "Скирк без последнего N3",
    "members": [
      "Skirk",
      "Furina",
      "Escoffier",
      "Vodyanitsa"
    ],
    "active": "skirk",
    "source": "https://keqingmains.com/q/skirk-quickguide/",
    "body": "furina burst,skill,attack; escoffier skill; if .escoffier.burst.ready { escoffier burst; } escoffier attack; vodyanitsa skill; skirk skill,attack:2,burst,attack:2,dash,attack:2,dash,attack:3,walk,attack:2,dash,attack:2,dash,attack:2,charge,attack:2,dash,attack:2,dash,attack:3,walk,attack:2,charge,attack:2,dash,attack:2;",
    "description": "Окно стойки Скирк: обычные атаки",
    "instructions": "Фурина Q E N1 → Эскофье E (Q) N1 → Водяница E → Скирк: E N2 Q, N2D N2D N3W, N2D N2D N2C, N2D N2D N3W, N2C N2D N2. Без последнего N3."
  },
  {
    "id": "skirk-old-1",
    "label": "Окно стойки Скирк: обычные атаки",
    "members": [
      "Skirk",
      "Furina",
      "Escoffier",
      "Vodyanitsa"
    ],
    "active": "skirk",
    "source": "https://keqingmains.com/q/skirk-quickguide/",
    "body": "furina skill,dash,burst; escoffier skill,burst; vodyanitsa skill; skirk skill, attack:2, burst, attack:5,dash,attack:5,dash,attack:5,dash,attack:2,charge,dash,attack:5,dash,attack:2;",
    "description": "Окно стойки Скирк: обычные атаки"
  },
  {
    "id": "skirk-old-2",
    "label": "Окно стойки Скирк: обычные атаки",
    "members": [
      "Skirk",
      "Vodyanitsa",
      "Escoffier",
      "Mona"
    ],
    "active": "skirk",
    "source": "https://keqingmains.com/q/skirk-quickguide/",
    "body": "if i==0 { vodyanitsa skill; escoffier skill,attack; } else if phase==0 { vodyanitsa skill; escoffier skill,attack,burst; } else { vodyanitsa burst,skill; escoffier skill,attack; } mona skill,burst; skirk skill, attack:2, burst, attack:5,dash,attack:5,dash,attack:5,dash,attack:2,charge,dash,attack:5,dash,attack:2;   phase=1-phase;",
    "description": "Окно стойки Скирк: обычные атаки"
  },
  {
    "id": "skirk-old-3",
    "label": "Окно стойки Скирк: обычные атаки",
    "members": [
      "Skirk",
      "Furina",
      "Escoffier",
      "Mona"
    ],
    "active": "skirk",
    "source": "https://keqingmains.com/q/skirk-quickguide/",
    "body": "furina skill,dash,burst; escoffier skill,burst; mona skill,burst; skirk skill, attack:2, burst, attack:5,dash,attack:5,dash,attack:5,dash,attack:2,charge,dash,attack:5,dash,attack:2;",
    "description": "Окно стойки Скирк: обычные атаки"
  },
  {
    "id": "skirk-old-4",
    "label": "Окно стойки Скирк: обычные атаки",
    "members": [
      "Skirk",
      "Furina",
      "Escoffier",
      "Yelan"
    ],
    "active": "skirk",
    "source": "https://keqingmains.com/q/skirk-quickguide/",
    "body": "furina skill,dash,burst; escoffier skill,burst; yelan skill,burst,attack; skirk skill, attack:2, burst, attack:5,dash,attack:5,dash,attack:5,dash,attack:2,charge,dash,attack:5,dash,attack:2;",
    "description": "Окно стойки Скирк: обычные атаки"
  },
  {
    "id": "skirk-old-6",
    "label": "Окно стойки Скирк: обычные атаки",
    "members": [
      "Skirk",
      "Furina",
      "Escoffier",
      "Columbina"
    ],
    "active": "skirk",
    "source": "https://keqingmains.com/q/skirk-quickguide/",
    "body": "furina skill,dash,burst; escoffier skill,attack,burst; columbina skill,attack,charge; skirk skill, attack:2, burst, attack:5,dash,attack:5,dash,attack:5,dash,attack:2,charge,dash,attack:5,dash,attack:2;",
    "description": "Окно стойки Скирк: обычные атаки"
  },
  {
    "id": "sand-1-kqm",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "YaeMiko",
      "Odette",
      "Anastasya"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "yaemiko skill:3; odette skill,skill; anastasya skill; if .anastasya.energy>=50 { anastasya burst; } sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-3-kqm",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "YaeMiko",
      "Odette",
      "Anastasya"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "yaemiko skill:3; anastasya skill; if .anastasya.energy>=50 { anastasya burst; } odette skill,skill; sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-01",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "YaeMiko",
      "Odette",
      "Escoffier"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "yaemiko skill:3; odette skill,skill; escoffier skill; if .escoffier.burst.ready { escoffier burst; } sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-02",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "YaeMiko",
      "Odette",
      "Vodyanitsa"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "yaemiko skill:3; odette skill,skill; vodyanitsa skill; sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-03",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "YaeMiko",
      "Odette",
      "Qiqi"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "yaemiko skill:3; odette skill,skill; if .qiqi.skill.ready { qiqi skill; } if .qiqi.burst.ready { qiqi burst; } sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-04",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "YaeMiko",
      "Odette",
      "Sucrose"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "yaemiko skill:3; odette skill,skill; sucrose attack,skill; sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-05",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "Odette",
      "Alyosha",
      "Escoffier"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "odette skill,skill; alyosha skill; if .alyosha.burst.ready { alyosha burst; } escoffier skill; if .escoffier.burst.ready { escoffier burst; } sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-06",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "Odette",
      "Alyosha",
      "Vodyanitsa"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "odette skill,skill; alyosha skill; if .alyosha.burst.ready { alyosha burst; } vodyanitsa skill; sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-07",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "Odette",
      "Alyosha",
      "Qiqi"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "odette skill,skill; alyosha skill; if .alyosha.burst.ready { alyosha burst; } if .qiqi.skill.ready { qiqi skill; } if .qiqi.burst.ready { qiqi burst; } sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-08",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "Odette",
      "Alyosha",
      "Sucrose"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "odette skill,skill; alyosha skill; if .alyosha.burst.ready { alyosha burst; } sucrose attack,skill; sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-09",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "Fischl",
      "Odette",
      "Alyosha"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "if .fischl.skill.ready { fischl skill; } else { if .fischl.burst.ready { fischl burst; } } odette skill,skill; alyosha skill; if .alyosha.burst.ready { alyosha burst; } sandrone skill; sandrone charge[frames=181],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[frames=181],skill;sandrone charge[frames=181],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  },
  {
    "id": "sand-more-nuk-control",
    "label": "Заряженные атаки Сандроне и перезапуск луча",
    "members": [
      "Sandrone",
      "YaeMiko",
      "Odette",
      "Alyosha"
    ],
    "active": "sandrone",
    "source": "local-reference",
    "body": "yaemiko skill:3; odette skill,skill; alyosha skill; if .alyosha.energy>=60 { alyosha burst; } sandrone skill; sandrone charge[beams=3],skill; if .sandrone.energy>=60 { sandrone burst; } sandrone charge[beams=3],skill; sandrone charge[beams=3],skill;",
    "description": "Заряженные атаки Сандроне и перезапуск луча",
    "distance": 2.1
  }
];
const sameTeam=(a,b)=>Array.isArray(a)&&a.length===4&&new Set(a).size===4&&b.length===4&&a[0]===b[0]&&b.every(k=>a.includes(k));
export const getRotationProfiles=(members)=>rotationProfiles.filter(p=>sameTeam(members,p.members));
