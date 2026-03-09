document.addEventListener("DOMContentLoaded",()=>{

const A=id=>document.getElementById(id)

let holidays=[]
let bunks=[]

const today=new Date()
A("asOfDate").valueAsDate=today


/* CURRENT ATTENDANCE CARD */

function updateCurrentAttendance(){

const attended=+A("attendedLectures").value
const total=+A("totalLectures").value

const display=A("current-attendance-display")
const value=A("current-percent-value")

if(total>0){

value.textContent=((attended/total)*100).toFixed(2)+"%"
display.classList.remove("hidden")

}else{

display.classList.add("hidden")

}

}

A("attendedLectures").addEventListener("input",updateCurrentAttendance)
A("totalLectures").addEventListener("input",updateCurrentAttendance)


/* DATE CONSTRAINTS */

function updateConstraints(){

const base=A("asOfDate").value

if(!base) return

A("holidayDate").min=base
A("bunkDate").min=base

}

A("asOfDate").addEventListener("change",updateConstraints)
updateConstraints()


/* HOLIDAYS */

A("addHolidayBtn").onclick=()=>{

const d=A("holidayDate").value
const base=A("asOfDate").value

if(d && !holidays.includes(d) && d>=base){

holidays.push(d)
renderHolidayList()

}

A("holidayDate").value=""

}

window.removeHoliday=function(date){

holidays=holidays.filter(x=>x!==date)
renderHolidayList()

}

function renderHolidayList(){

const list=A("holidayList")
list.innerHTML=""

holidays.sort()

holidays.forEach(d=>{

const li=document.createElement("li")

li.innerHTML=`
${new Date(d).toDateString()}
<button class="remove-btn" onclick="removeHoliday('${d}')">Remove</button>
`

list.appendChild(li)

})

}


/* BUNK DAYS */

A("addBunkBtn").onclick=()=>{

const d=A("bunkDate").value
const base=A("asOfDate").value

if(d && !bunks.includes(d) && d>=base){

bunks.push(d)
renderBunkList()

}

A("bunkDate").value=""

}

window.removeBunk=function(date){

bunks=bunks.filter(x=>x!==date)
renderBunkList()

}

function renderBunkList(){

const list=A("bunkList")
list.innerHTML=""

bunks.sort()

bunks.forEach(d=>{

const li=document.createElement("li")

li.innerHTML=`
${new Date(d).toDateString()}
<button class="remove-btn" onclick="removeBunk('${d}')">Remove</button>
`

list.appendChild(li)

})

}


/* TARGET ATTENDANCE CALCULATION */

A("calculateBtn").onclick=()=>{

let attended=+A("attendedLectures").value
let total=+A("totalLectures").value

const lpd=+A("lecturesPerDay").value
const wd=+A("workingDays").value
const target=+A("targetPercent").value

let date=new Date(A("asOfDate").value)

if(!attended || !total || !lpd || !wd || !target){

A("result").innerHTML="⚠️ Please fill all fields"
return

}

let lecturesNeeded=0
let daysNeeded=0

let log=""

/* DAY BY DAY SIMULATION */

while((attended/total)*100 < target){

date.setDate(date.getDate()+1)

const key=date.toISOString().split("T")[0]
const day=date.getDay()

if(day>0 && day<=wd){

if(holidays.includes(key)){

log+=`<div class="day-entry">🎉 ${date.toDateString()} — Holiday</div>`
continue

}

total+=lpd

if(bunks.includes(key)){

const percent=((attended/total)*100).toFixed(2)

log+=`<div class="day-entry">
😴 ${date.toDateString()} — You bunked class! Attendance now ${percent}%
</div>`

}else{

attended+=lpd
lecturesNeeded+=lpd
daysNeeded++

const percent=((attended/total)*100).toFixed(2)

log+=`<div class="day-entry">
📚 ${date.toDateString()} — Attendance becomes ${percent}%
</div>`

}

}

}


/* SUMMARY RESULT */

A("result").innerHTML=`

<strong>Lectures required:</strong> ${lecturesNeeded}<br><br>

<strong>College days required:</strong> ${daysNeeded}<br><br>

<strong>Target date:</strong><br>
${date.toDateString()}

`

A("progression").innerHTML=log

}

})