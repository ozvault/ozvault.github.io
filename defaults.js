// ---- Defaults. ----
const WIKI="https://runescape.wiki/w/";
const DEFAULTS = {
  daily: [
    {name:"Nemi Forest", url:"https://www.reddit.com/r/NemiForest/new/", note:"Check r/NemiForest for the current location"},
    {name:"Sinkholes", note:"2x"},
    {name:"Runesphere"},
    {name:"Crystal Tree Blossom", note:"Collect crystal tree blossom for perfect plus potions"},
    {name:"Invention Machine", note:"Fill and collect from invention machine"},
    {name:"Archaeology Research"},
    {name:"Goebie Bands", note:"Supply Run"},
    {name:"Menaphos Obelisk / Scarabs", note:"SoulObby’ FC"},
    {name:"Big Chinchompa", note:"Private hunting instance"},
    {name:"Fixate Charges", note:"Use x3 fixate charges for guaranteed artefacts (eg, Red Rum Relics III)"},
    {name:"Arc Contracts", note:"Complete up to 7 contracts in the Arc for chimes and xp. Deplete claimed island."},
    {name:"Rapid Growth", note:"Make plants grow faster up to 2x a day"},
    {name:"Book of Char", note:"Drop logs on the ground and use book for fast firemaking xp"},
    {name:"Bak Bolts", note:"Fletch bakriminel bolts. Every 6H"},
    {name:"Ports", note:"Manage player owned port and buy resources from Black Marketeer"},
    {name:"Player Owned Farm"},
    {name:"Herb Run"},
    {name:"Invention Shop Run", wiki:"", note:""}
  ],
  weekly: [
    {name:"Reaper Tasks", note:"300 points cap"},
    {name:"Thalmund’s Wares", note : "Check Wiki for Stock"},
    {name:"Help Meg", note: "Check Wiki for Answers"},
    {name:"Tears of Guthix"},
    {name:"Herby Werby"},
    {name:"Penguin Hide and Seek"},
    {name:"Agoroth"},
    {name:"Water Filtration"},
    {name:"Miscellania", note:"Check approval rating and funds in coffer"},
    {name:"Fort BXP", wiki:""},
    {name:"Soul Supplies", note:"Claim free supplies from Lupe’s Soul Supplies"},
    {name:"Broad Arrowheads", note:"Taverly + any other slayer master"},
    {name:"Rune Shop Run", note:""},
    {name:"Circus"},
    {name:"Advance Time", note:"Requires Time rune, which can be obtained via Runecrafting, pickpocketing Wizards’ Tower master mage or Heists"}
  ],
  monthly: [
    {name:"Giant Oyster"},
    {name:"God Statues"},
    {name:"Troll Invasion"},
    {name:"Effigy Incubator"},
    {name:"Dream of Iaia XP"}
  ]
};
// Reset times are UTC. Weekly resets Wednesday 00:00 UTC, monthly on the 1st.
const WEEKLY_RESET_DAY = 3; // 0=Sun … 3=Wed
const WARN_MS = {daily:2*36e5, weekly:24*36e5, monthly:48*36e5};
const CYCLES = {
  daily:  {title:"Dailies",unit:"day",  last(n){return Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate())}, next(l){return l+864e5},prev(l){return l-864e5}},
  weekly: {title:"Weeklies",unit:"week", last(n){const m=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate());return m-((n.getUTCDay()-WEEKLY_RESET_DAY+7)%7)*864e5}, next(l){return l+6048e5},prev(l){return l-6048e5}},
  monthly:{title:"Monthlies",unit:"month",last(n){return Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),1)}, next(l){const d=new Date(l);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)},prev(l){const d=new Date(l);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-1,1)}}
};

const SHOP_SUBS={
"Invention Shop Run":[["Slayer Equipment","Enchanted gem pack, broad arrowheads, insulated boots"],["Zaff’s Superior Spellcasting","Varrock: armour, staves, wands, orbs"],["Betty’s Magic Emporium","Port Sarim: armour, staves, wands, orbs"],["Lowe’s Archery Emporium","Varrock: armour, crossbows, bows"],["Martin Thwait’s Lost and Found","Rogue’s Den: knives and claws"],["White Knight Master Armoury","White Knights’ Castle: all items"],["Ali Morrisane","After Ali the Trader: blackjacks"]],
"Rune Shop Run":[["Mage Bank"],["Wizards’ Guild"],["Lunar Isle"],["Mage of Zamorak"],["Pest Control"],["Ali’s Discount Wares","After The Feud"]]};
