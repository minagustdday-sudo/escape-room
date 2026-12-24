const CODE = "2309";
const WORD = "UNDER";
const ITEMS = {
    brassKey: "brass key",
    silverKey: "silver key",
    torch: "flashlight",
    halfA: "torn half (left)",
    halfB: "torn half (right)",
    letter: "mended letter",
    fuse: "fuse"
};

const ROOMS = [
    {
        name: "Study",
        wall: "darkslategrey",
        floor: "saddlebrown",
        windowX: 39,

        spots: [
            {id: "shelf", label: "bookshelf", art: "shelf"},
            {id: "note", label:"note", art:"note"},
            {id:"desk", label: "desk", art: "desk"},
            {id: "drawer",label:"drawer",art:"drawer"},
            {id:"key", label:"key", art:"key"},
            {id:"rug",label:"rug",art:"rug"},
            {id:"vial",label:"green vial",art:"vial"}
        ]
    },
    {
        name: "Living Room",
        wall: "rosybrown",
        floor: "sienna",
        windowX: 17,

        spots:[
            {id:"painting", label:"painting", art:"painting"},
            {id:"cabinet", label:"cabinet", art:"cabinet"},
            {id:"table", label:"coffee table", art:"table"},
            {id:"torch", label:"flashlight", art:"torch"},
            {id:"teacup", label:"teacup",art:"cup"},
            {id:"chair",label:"armchair",art:"chair"}
        ]
    },
    {
        name:"Exit Hallway",
        wall: "slategrey",
        floor: "dimgray",
        windowX: 10,
        
        spots: [
            {id:"corner", label:"Dark corner", art:"corner"},
            {id:"panel",label:"keypad",art:"panel"},
            {id:"door",label:"Exit Door", art:"door"}
        ]
    },

    {
        name: "Attic",
        wall:"darkolivegreen",
        floor:"saddlebrown",
        windowX: 46,

        spots: [
            {id:"box", label:"hat box", art:"box"},
            {id:"trunk",label:"trunk",art:"trunk"},
            {id:"tin",label:"rat poison",art:"tin"}
        ]
    }
];

let state= {room:0, inventory: [], selected: null, entry:"",flags: {} };
let lastRoom=null;
let dials= [0,0,0,0,0];

function $(id){
    return document.getElementById(id);
}

function say(text){
    $("message").textContent = text;
}

function showClue(style, title, text){
    $("clueTitle").textContent=title;
    $("paper").className=style;
    $("paper").textContent=text;
    $("clue").showModal();
}

function pickUp(item){
    state.inventory.push(item);
    state.flags["got_"+item] = true;
}

function consume(item){
    state.inventory = state.inventory.filter(function(i){
        return i !== item;
    });
    state.selected = null;
}

function tryUnlock(flag, neededItem, lockedText, successText){
    if(state.selected !== neededItem){
        say(state.selected ? "Uh oh, wrong place wrong time ;)" : lockedText);
        return false;
    }
    consume(neededItem);
    state.flags[flag]=true;
    say(successText);
    return true;
}

function handleSpotClick(id){
    if(id==="shelf"){
        say("*Cough cough* It's a bit dusty in here, despite that i can spot a folded note! Pick it up!");
    }else if(id === "note"){
        state.flags.noteRead = true;
        showClue("", "I'm so sorry everyone", "I couldn't take it anymore...I gave it all an END" + CODE[3] + "\n\n -Emily Smith");
    }else if(id==="desk"){
        say("I wouldn't like to carry this one, seems heavy. Woah it's rumbling down there, is that a drawer?? hmm brass lock...");
    }else if(id==="drawer"){
        if(state.flags.drawerOpen){
            say("You took everything, it's now empty (the greed they talk abt in the Bible ahh)");
        }else if(tryUnlock("drawerOpen", "brassKey", "it's locked you dummy, dont you see the brass lock??","Swoosh, wow you opened it, sneaky sneaky. Now sell the silver key the prices for silver went up!")){
            pickUp("silverKey");
        }
    }else if(id === "rug"){
        if(state.flags.rugMoved){
            say("So caring, you can't put it back to place, nice try tho sweetheart <3");
        }else{
            state.flags.rugMoved = true;
            say("after trying to look for cockroaches under the rug- oh wait, thats a brass key!")
        }
    }else if(id==="key"){
        pickUp("brassKey");
        say("Wow you picked it up, don't you think that they hid it for some reason? Fine, you can use it somewhere with a BRASS LOCK.");
    } else if(id === "vial"){
        showClue("cipher", "Label on the vial", "Oh the poison she got kill- AHEM killed herself with... \nShelf 8-3-0-5\n\n Pepermint-y!");
    } else if(id==="painting"){
        state.flags.paintingSeen=true;
        showClue("photo","torn photo behind the frame","Mrs. Smith and her husband. Why is her husband's face torn away..\n\n On the back: "+ CODE[0]);
    } else if(id==="cabinet"){
        if(!state.flags.cabinetOpen){
            if(!tryUnlock("cabinetOpen", "silverKey", "Locked, you tryna see what's in this cabinet too?? hint: SILVER KEYHOLEEE", "open sesame! the cabinet reveals gold! (no it doesn't, didn't you sell the silver key??? low IQ moment.)")){
                return;
            }
        }
        showClue("cipher","scratched inside the door...", "SECOND!! " +CODE[1]+"\n\nWhen words hide step each letter back by one...(so mysterious idek what i meant there)");
    }else if(id==="table"){
        say("Coffe table with stains of tea...it's strawberry tea right...?")
    }else if(id==="torch"){
        pickUp("torch");
        say("wow look at this genius, found a way to see in a perfectly lit room...(congrats on the flashlight SO HARD TO FIND.)");
    }else if(id==="teacup"){
        showClue("","under the saucer...","the doctor did it! code 1-1-8-2.\n\nThe ink is still wet...are we believing this..?");
    }else if(id==="chair"){
        if(state.flags.got_halfA){
            say("bro you already took everything there was, only crumbs left under the cushion...");
        }else{
            pickUp("halfA");
            say("under the cushion...half of a letter...take it!")
        }
    }else if(id==="corner"){
        if(state.flags.cornerLit){
            say("You have litten up the sacred words of chalk. DUNNN DUNNNN DUUUUNNNN"+ CODE[2]);
        }else{
            tryUnlock("cornerLit","torch","it's so dark in here I can't see even though I have my glasses on..", "You have litten up the sacred words of chalk. DUNNN DUNNNN DUUUUNNNN"+CODE[2]+".");
        }
    }else if(id==="panel"){
            if(!state.flags.fuseIn){
                if(!tryUnlock("fuseIn","fuse","bleh it doesn't work without a fuse!", "The keypad has awoken or sum")){
                    return;
                }
            }
            if(state.flags.unlocked){
                say("unlocked. GREEN!")
            }else{
                state.entry = "";
                $("feedback").textContent= "Enter 4 Digits.";
                $("display").textContent = "----";
                $("keypad").showModal();
            }
        }else if(id==="door"){
            if(!state.flags.unlocked){
                say("the door is closed dont you see the goddamn keypad...WHAT ARE YOU WAITING FOR WRITE THE CODE!");
            }else{
                $("win").showModal();
            }
        }else if(id==="box"){
            if(state.flags.got_halfB){
                say("An empty hat box :P");
            }else {
                pickUp("halfB");
                say("you found the right half of the torn letter!");
            }
        }else if(id==="trunk"){
            if(state.flags.trunkOpen){
                showClue("","Emily's last page...", "My husband brews my tea, each night it tastes more bitter..");
            }else {
                $("lock").showModal();
            }
        }else if(id==="tin"){
            showClue("cipher", "dusty tin", "rat poison\nLot 6624\n\nthis isn't even opened...");
        }
    }



function isVisible(id){
    if (id==="key") return state.flags.rugMoved && !state.flags.got_brassKey;
    if(id==="torch") return !state.flags.got_torch;
    return true;
    
}

function render(){
    const room = ROOMS[state.room];
    $("roomName").textContent = room.name;
    $("tabs").innerHTML = "";
    for(let i=0; i<ROOMS.length; i++){
        const tab= document.createElement("button");
        tab.textContent = ROOMS[i].name;
        if(i === state.room) tab.className = "active";
        tab.onclick = function() {
            state.room = i;
            say("you have entered... the " + ROOMS[i].name.toLowerCase()+"!");
            render();
        };
        $("tabs").appendChild(tab);
    }

    const scene = $("scene");
    scene.className = "room-" + room.name.split(" ")[0].toLowerCase();
    scene.style.background="linear-gradient(" + room.wall + " 75%, "+ room.floor +" 75%)";
    scene.innerHTML = "";

    const floor = document.createElement("div");
    floor.className = "decor floor";
    scene.appendChild(floor);

    const win= document.createElement("div");
    win.className = "decor window";
    win.style.left = room.windowX + "%";
    scene.appendChild(win);

    const lamp= document.createElement("div");
    lamp.className = "decor lamp";
    scene.appendChild(lamp);

    for(let d=0; d<12; d++){
        const dust = document.createElement("div");
        dust.className = "decor dust";
        dust.style.left= ((d*29)% 95) + "%";
        dust.style.top= (20+(d*37)% 70) +"%";
        dust.style.animationDelay= "-" + (d * 0.7) + "s";
        scene.appendChild(dust);
    }
 
    if(lastRoom !== state.room){
        scene.classList.remove("fade");
        lastRoom = state.room;
    }

    for(let s=0; s<room.spots.length; s++){
        const spot = room.spots[s];
        if(!isVisible(spot.id)) continue;
        
        const buttons = document.createElement("button");
        buttons.className= "spot "+ spot.art;
        buttons.textContent = spot.label;
        
        if(spot.id=== "rug" && state.flags.rugMoved) buttons.classList.add("moved");

        if((spot.id === "drawer" && state.flags.drawerOpen)||(spot.id==="cabinet" && state.flags.cabinetOpen)|| (spot.id==="door"&& state.flags.unlocked)){
            buttons.classList.add("open");
        }

        if(spot.id==="corner"&& state.flags.cornerLit){
            buttons.classList.add("lit");
            buttons.textContent = CODE[2];
        }
        buttons.onclick = function(){
            handleSpotClick(spot.id);
            render();
        };
        scene.appendChild(buttons);
    }

const bar = $("inventory");
bar.innerHTML = "<strong>Inventory</strong>";
if(state.inventory.length === 0){
    bar.append("Empty");
}
for(let j=0; j<state.inventory.length; j++){
    const item = state.inventory[j];
    const itemButton = document.createElement("button");
    itemButton.textContent = ITEMS[item];
    if(state.selected === item) itemButton.className = "selected";
    itemButton.onclick=function(){
       if((state.selected === "halfA" && item=== "halfB")||(state.selected==="halfB"&& item==="halfA")){
        consume("halfA");
        consume("halfB");
        pickUp("letter");
        say("the halves fit...open the letter and READ it.")
        render();
        return;
       }
       state.selected=(state.selected===item) ? null : item;
       if(item==="letter"){
        showClue("cipher","mended letter","the attic trunk answers to:\n\n VOEFS");
       }else{
        say(state.selected ? ITEMS[item] + " selected. click to use" : "item put awayyyyy....");
       }
       render();
    };
    bar.appendChild(itemButton);
    }
}

$("closeClue").onclick=function() {$("clue").close();};

function drawKeypad(){
    const keys=["1","2","3","4","5","6","7","8","9","Clear","0","Submit"];
    $("keys").innerHTML="";
    for(let i = 0; i< keys.length; i++){
        const key= keys[i];
        const button= document.createElement("button");
        button.textContent=key;
        button.onclick=function(){
            if(key==="Clear"){
                state.entry="";
                $("feedback").textContent="Cleared.";
            }else if(key==="Submit"){
                if(state.entry===CODE){
                state.flags.unlocked=true;
                $("keypad").close();
                say("you're righttt how'd u guess thattt. u unlocked it!");
                render();
            }else{
                $("feedback").textContent="BEEP WRONGGGG. try again bruh";
                state.entry="";
            }
        }else if(state.entry.length < 4){
            state.entry += key;
        }
        $("display").textContent = state.entry.padEnd(4, "-");
        };
        $("keys").appendChild(button);
    }
}
$("closeKeypad").onclick = function(){
    $("keypad").close();
};
drawKeypad();

function drawDials(){
    $("dials").innerHTML="";
    for(let i=0; i<dials.length; i++){

        const b= document.createElement("button");

        b.textContent = String.fromCharCode(65 + dials[i]);

        b.onclick=function(){
            dials[i] = (dials[i]+1) % 26;
            drawDials();
        };

        $("dials").appendChild(b);
    }
}

$("tryWord").onclick = function(){
let guess = "";
for(let i = 0; i<dials.length;i++){
    guess+= String.fromCharCode(65 + dials[i]);
}
if(guess===WORD){
    $("lock").close();
    state.flags.trunkOpen=true;
    pickUp("fuse");
    say("the trunk has been opened..fuse..and whats that, oh just a piece of paper. EMILY'S LAST PAGE???");
    render();
    showClue("","Emily's last page", "My husband brews my tea, each night it tastes more bitter...");
} else {
    say("BEEEP WRONG. that doesn't unlock the trunk. remember 1 letter less than the given.");
    $("lock").close();
}
};
$("closeLock").onclick= function(){
    $("lock").close();
}

function resetGame(){
    state = {room:0, inventory: [], selected: null, entry:"", flags: {} };
    dials = [0, 0, 0, 0, 0];
    drawDials();
    say("Wake up... oh where are you? you don't know? righttt right, well you're at the Smith's house, murder happened search up!");
    render();
}
$("reset").onclick = resetGame;


$("again").onclick = function(){
    $("win").close();
    resetGame();
};

drawDials();
render();

$("hints").onclick= function(){
    if(!state.flags.rugMoved){
        say("Hint: check under the rug in the study");
    }else if(!state.flags.got_brassKey){
        say("hint: select the brass key and click the desk drawer in the study");
    }else if(!state.flags.drawerOpen){
        say("hint:Select the brass key and open the cabinet in the living room");
    }else if(!state.flags.cabinetOpen){
        say("hint: select the silver key and open the cabinet in the living room");
    }else if(!state.flags.got_torch){
        say("Hint:Grab the flashlight on the living room coffee table");
    }else if(!state.flags.cornerLit){
        say("Hint: Use the flashlight on the dark corner in the exit hallway");
    }else if(!state.flags.got_halfA){
        say("hint: check under the cushion of the chair in the living room");
    }else if(!state.flags.got_halfB){
        say("hint: look inside the hat box in the attic");
    }else if(!state.flags.got_letter && !state.flags.trunkOpen){
        say("hint: select one torn half in your inventory, then click the other one to mend them");
    }else if(!state.flags.trunkOpen){
        say("Hint: read the mended letter (VOEFS), shift every letter BACK by 1 and unlock the attic trunk");
    }else if(!state.flags.fuseIn){
        say("Hint: select the fuse and click the keypad in the exit hallway");
    }else if(!state.flags.unlocked){
        say("hint: enter the 4 digits (painting, cabinet, dark corner, study note)");
    }else{
        say("Hint: the door is unlocked! click the exit door to escape");
    }
};