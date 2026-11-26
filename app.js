const workouts = [
 {id:"tue",day:"TUE",short:"Upper A",title:"Tuesday · Upper Body A + Abs",subtitle:"Chest, back, shoulders, arms and abs",exercises:[
 ["Chest Press","3 sets × 10–12 reps"],["Incline Dumbbell Press","3 sets × 10–12 reps"],["Lat Pulldown","3 sets × 10–12 reps"],["Seated Cable Row","3 sets × 10–12 reps"],["Lateral Raises","3 sets × 12–15 reps"],["Bicep Curls","3 sets × 10–12 reps"],["Triceps Pushdown","3 sets × 10–12 reps"],["Cable Crunch","3 sets × 12–15 reps"]
 ]},
 {id:"wed",day:"WED",short:"Lower A",title:"Wednesday · Lower Body A + Abs",subtitle:"Legs, calves and core",exercises:[
 ["Leg Press","3 sets × 10–12 reps"],["Seated Leg Curl","3 sets × 12 reps"],["Leg Extension","3 sets × 12 reps"],["Romanian Deadlift","3 sets × 10 reps"],["Calf Raises","3 sets × 15 reps"],["Reverse Crunch","3 sets × 12–15 reps"],["Plank","3 sets × 30–45 seconds"]
 ]},
 {id:"fri",day:"FRI",short:"Upper B",title:"Friday · Upper Body B",subtitle:"Chest, back, shoulders and arms",exercises:[
 ["Incline Chest Press","3 sets × 10–12 reps"],["Cable Chest Fly","3 sets × 12 reps"],["One-Arm Dumbbell Row","3 sets × 10–12 each arm"],["Close-Grip Lat Pulldown","3 sets × 10–12 reps"],["Shoulder Press","3 sets × 10 reps"],["Hammer Curls","3 sets × 12 reps"],["Overhead Triceps Extension","3 sets × 12 reps"]
 ]},
 {id:"sat",day:"SAT",short:"Lower B",title:"Saturday · Lower Body B + Abs",subtitle:"Legs, glutes, calves and core",exercises:[
 ["Goblet Squats","3 sets × 10–12 reps"],["Lying Leg Curl","3 sets × 12 reps"],["Hip Thrust","3 sets × 10–12 reps"],["Leg Extension","3 sets × 12 reps"],["Seated Calf Raises","3 sets × 15 reps"],["Captain's Chair Knee Raises","3 sets × 10–15 reps"],["Side Plank","2 sets × 30 seconds each side"]
 ]}
];
const $ = s => document.querySelector(s);
let active = "tue";
let state = JSON.parse(localStorage.getItem("sixpackState") || "{}");
let weights = JSON.parse(localStorage.getItem("sixpackWeights") || "[]");
function save(){localStorage.setItem("sixpackState",JSON.stringify(state));}
function weekKey(){const d=new Date();const x=new Date(d);x.setDate(d.getDate()-((d.getDay()+6)%7));return x.toISOString().slice(0,10);}
function key(day,i){return weekKey()+"_"+day+"_"+i;}
function isDone(w){return w.exercises.every((_,i)=>!!state[key(w.id,i)]);}
function renderTabs(){
 $("#dayTabs").innerHTML=workouts.map(w=>`<button class="day-tab ${active===w.id?"active":""} ${isDone(w)?"done":""}" data-day="${w.id}">${w.day}<span>${w.short}</span></button>`).join("");
 document.querySelectorAll(".day-tab").forEach(b=>b.addEventListener("click",()=>{active=b.dataset.day;render();}));
}
function renderWorkout(){
 const w=workouts.find(x=>x.id===active);
 $("#workoutPanel").innerHTML=`<div class="workout-card"><div class="workout-title"><h3>${w.title}</h3><p>${w.subtitle}</p></div>${w.exercises.map((e,i)=>`<label class="exercise ${state[key(w.id,i)]?"completed":""}"><div><div class="exercise-name">${i+1}. ${e[0]}</div><div class="exercise-detail">${e[1]}</div></div><input type="checkbox" data-index="${i}" ${state[key(w.id,i)]?"checked":""} aria-label="Complete ${e[0]}"></label>`).join("")}<div class="day-actions"><button class="action" id="resetDay">Reset workout</button><button class="action primary" id="finishDay">${isDone(w)?"Workout completed ✓":"Complete workout"}</button></div></div>`;
 document.querySelectorAll(".exercise input").forEach(c=>c.addEventListener("change",()=>{state[key(w.id,+c.dataset.index)]=c.checked;save();render();}));
 $("#resetDay").addEventListener("click",()=>{w.exercises.forEach((_,i)=>delete state[key(w.id,i)]);save();render();toast("Workout reset");});
 $("#finishDay").addEventListener("click",()=>{if(isDone(w)){toast("Already completed");return;}w.exercises.forEach((_,i)=>state[key(w.id,i)]=true);save();render();toast("Workout completed. Great work!");});
}
function renderProgress(){
 const count=workouts.filter(isDone).length;
 $("#weekCount").textContent=`${count} / 4`;
 $("#weekBar").style.width=(count/4*100)+"%";
}
function renderWeights(){
 $("#weightHistory").innerHTML=weights.slice(-6).reverse().map(x=>`<span class="weight-chip">${x.value} kg · ${x.date}</span>`).join("");
}
function render(){renderTabs();renderWorkout();renderProgress();renderWeights();}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800);}
$("#weightForm").addEventListener("submit",e=>{e.preventDefault();const value=Number($("#weightInput").value);if(!value)return;weights.push({value:value.toFixed(1),date:new Date().toLocaleDateString()});localStorage.setItem("sixpackWeights",JSON.stringify(weights));$("#weightInput").value="";renderWeights();toast("Weight saved");});
let deferredPrompt;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false;});
$("#installBtn").addEventListener("click",async()=>{if(!deferredPrompt){toast("On iPhone: Share → Add to Home Screen");return;}deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("#installBtn").hidden=true;});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
render();