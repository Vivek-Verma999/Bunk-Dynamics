document.addEventListener('DOMContentLoaded', () => {

const today = new Date();

const asOfDateInput = document.getElementById('asOfDate');
const endDateInput = document.getElementById('endDate');
const holidayInput = document.getElementById('holidayDate');

asOfDateInput.valueAsDate = today;

function updateDateConstraints(){

const base = asOfDateInput.value;

if(!base) return;

endDateInput.min = base;
holidayInput.min = base;

}

asOfDateInput.addEventListener("change",updateDateConstraints);
updateDateConstraints();


/* CURRENT ATTENDANCE CARD */

function updateCurrentAttendance(){

const attended = +document.getElementById("attendedLectures").value
const total = +document.getElementById("totalLectures").value

const display = document.getElementById("current-attendance-display")
const value = document.getElementById("current-percent-value")

if(total>0){

value.textContent=((attended/total)*100).toFixed(2)+"%"
display.classList.remove("hidden")

}else{

display.classList.add("hidden")

}

}

document.getElementById("attendedLectures")
.addEventListener("input",updateCurrentAttendance)

document.getElementById("totalLectures")
.addEventListener("input",updateCurrentAttendance)

})

let holidays=[];

/* ADD HOLIDAY */

document.getElementById("addHolidayBtn").onclick=()=>{

const input=document.getElementById("holidayDate")
const value=input.value
const base=document.getElementById("asOfDate").value

if(value && !holidays.includes(value) && value>=base){

holidays.push(value)
renderHolidayList()

}

input.value=""

}

/* REMOVE HOLIDAY */

function removeHoliday(date){

holidays=holidays.filter(d=>d!==date)
renderHolidayList()

}

/* RENDER HOLIDAY LIST */

function renderHolidayList(){

const list=document.getElementById("holidayList")
list.innerHTML=""

holidays.sort()

holidays.forEach(date=>{

const li=document.createElement("li")

const displayDate=new Date(date).toDateString()

li.innerHTML=`
${displayDate}
<button class="remove-btn" onclick="removeHoliday('${date}')">Remove</button>
`

list.appendChild(li)

})

}


/* ORIGINAL CALCULATION FUNCTION — UNTOUCHED */

function calculateAttendance(){

const totalLecturesInput=parseInt(document.getElementById('totalLectures').value);
const attendedLecturesInput=parseInt(document.getElementById('attendedLectures').value);
const asOfDateInput=document.getElementById('asOfDate').value;
const lecturesPerDay=parseInt(document.getElementById('lecturesPerDay').value);
const workingDays=parseInt(document.getElementById('workingDays').value);
const endDateInput=document.getElementById('endDate').value;
const resultDiv=document.getElementById('result');

if(isNaN(totalLecturesInput)||isNaN(attendedLecturesInput)||isNaN(lecturesPerDay)||isNaN(workingDays)||!endDateInput||!asOfDateInput){

resultDiv.innerHTML="<p style='color:red;'>⚠️ Please fill in all fields correctly!</p>";
return;

}

const asOfDate=new Date(asOfDateInput);
const endDate=new Date(endDateInput);

let analysisDate=new Date(asOfDate);
analysisDate.setDate(analysisDate.getDate()+1);

let projectedTotal=totalLecturesInput;
let projectedAttended=attendedLecturesInput;
let totalFutureWorkingDays=0;
let output="";

while(analysisDate<=endDate){

const dayOfWeek=analysisDate.getDay();
const formattedDate=analysisDate.toISOString().split('T')[0];

if(dayOfWeek>=1 && dayOfWeek<=workingDays){

if(holidays.includes(formattedDate)){

output+=`<p><strong>${analysisDate.toDateString()}:</strong> Holiday 🎉</p>`;

}else{

projectedTotal+=lecturesPerDay;
projectedAttended+=lecturesPerDay;
totalFutureWorkingDays++;

const attendancePercent=((projectedAttended/projectedTotal)*100).toFixed(2);

output+=`<p><strong>${analysisDate.toDateString()}:</strong> Attendance will be ${attendancePercent}%</p>`;
}

}else{

output+=`<p><strong>${analysisDate.toDateString()}:</strong> Weekend ⛱️</p>`;
}

analysisDate.setDate(analysisDate.getDate()+1);

}

const finalAttendance=((projectedAttended/projectedTotal)*100).toFixed(2);

resultDiv.innerHTML=`
<p><strong>Projected Attendance:</strong> ${finalAttendance}%</p>
<hr>
${output}
`;

}
