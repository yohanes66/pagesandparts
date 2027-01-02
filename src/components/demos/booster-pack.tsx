import { BoosterPack, type BoosterCard } from "../../parts/booster-pack";
import { control, type Demo } from "../demo-kit";
import "./booster-fonts.css";

// Kept separate from the common game-art glob: these assets load only with this demo.
const art = import.meta.glob<{src:string}>("../../assets/booster/*.webp", {eager:true,import:"default"});
const asset = (name:string) => art["../../assets/booster/"+name+".webp"].src;
const cards:BoosterCard[]=[
  {name:"Bram",role:"Knight",rarity:"Common",image:asset("bram-win"),emblem:asset("bram-emblem"),crest:asset("crest-guard"),pattern:asset("bram-pattern"),house:"#334bc4",shadow:"#17235c"},
  {name:"Wren",role:"Ranger",rarity:"Rare",image:asset("wren-win"),emblem:asset("wren-emblem"),crest:asset("crest-blade"),pattern:asset("wren-pattern"),house:"#37866e",shadow:"#215849"},
  {name:"Odile",role:"Mage",rarity:"Epic",image:asset("odile-win"),emblem:asset("odile-emblem"),crest:asset("crest-spell"),pattern:asset("odile-pattern"),house:"#8e5ac6",shadow:"#4b256e"},
];
export const demo:Demo = {
  tag:"BoosterPack",fixed:['cards={cards}', 'brandName="Tricrest"', 'logo={logo}', 'backPattern={backPattern}'],size:[20,28.5],
  controls:{duration:control("Reveal time",800,2400,20,1460,"ms")},
  auto:async(h,v)=>{
    h.restart();await h.wait(250);
    await h.click('[data-bp="seal"]');await h.wait(v.duration*1.32+500);
    await h.click('[data-bp="cardInspector"]');await h.wait(600);
    await h.click('[data-bp="cardInspector"]');await h.wait(550);
    await h.click('[data-bp="next"]');await h.wait(750);
    await h.click('[data-bp="next"]');await h.wait(v.duration*1.1+1000);
    if(!h.gallery){await h.hover('[data-bp="cardInspector"]',[[.25,.32],[.77,.28],[.64,.78]],900);await h.wait(650);}
    await h.wait(1000);
  },
  render:v=><BoosterPack cards={cards} brandName="Tricrest" logo={asset("tricrest-logo")} backPattern={asset("bram-pattern")} duration={v.duration} className="bp-tricrest"/>,
};
