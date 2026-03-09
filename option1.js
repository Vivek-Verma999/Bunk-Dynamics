document.addEventListener('DOMContentLoaded', () => {

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const asOfDateInput = document.getElementById('asOfDate');
  const endDateInput = document.getElementById('endDate');
  const holidayInput = document.getElementById('holidayDate');

  asOfDateInput.valueAsDate = today;
  endDateInput.setAttribute('min', tomorrow.toISOString().split('T')[0]);

  function updateDateConstraints() {
    const base = asOfDateInput.value;
    if (!base) return;

    endDateInput.min = base;
    holidayInput.min = base;
  }

  asOfDateInput.addEventListener("change", updateDateConstraints);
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

});

let holidays = [];

document.getElementById('addHolidayBtn').addEventListener('click', () => {

  const dateInput = document.getElementById('holidayDate');
  const dateValue = dateInput.value;
  const baseDate = document.getElementById("asOfDate").value;

  if (dateValue && !holidays.includes(dateValue) && dateValue >= baseDate) {
    holidays.push(dateValue);
    updateHolidayList();
  }

  dateInput.value = '';
});

function removeHoliday(date) {
  holidays = holidays.filter(d => d !== date);
  updateHolidayList();
}

function updateHolidayList() {
  const list = document.getElementById('holidayList');
  list.innerHTML = '';

  holidays.sort((a, b) => new Date(a) - new Date(b));

  holidays.forEach(date => {

    const li = document.createElement('li');
    const displayDate = new Date(date.replace(/-/g, '/'));

    li.innerHTML = `${displayDate.toDateString()}
      <button onclick="removeHoliday('${date}')">Remove</button>`;

    list.appendChild(li);
  });
}

/* ORIGINAL CALCULATION FUNCTION */

function calculateAttendance() {

  const totalLecturesInput = parseInt(document.getElementById('totalLectures').value);
  const attendedLecturesInput = parseInt(document.getElementById('attendedLectures').value);
  const asOfDateInput = document.getElementById('asOfDate').value;
  const lecturesPerDay = parseInt(document.getElementById('lecturesPerDay').value);
  const workingDays = parseInt(document.getElementById('workingDays').value);
  const endDateInput = document.getElementById('endDate').value;
  const resultDiv = document.getElementById('result');

  if (isNaN(totalLecturesInput) || isNaN(attendedLecturesInput) || isNaN(lecturesPerDay) || isNaN(workingDays) || !endDateInput || !asOfDateInput) {
    resultDiv.innerHTML = "<p style='color:red;'>⚠️ Please fill in all fields correctly!</p>";
    return;
  }

  const asOfDate = new Date(asOfDateInput.replace(/-/g, '/'));
  const endDate = new Date(endDateInput.replace(/-/g, '/'));

  asOfDate.setHours(0, 0, 0, 0);
  endDate.setHours(0, 0, 0, 0);

  if (endDate <= asOfDate) {
    resultDiv.innerHTML = "<p style='color:red;'>⚠️ End date must be after As Of Date.</p>";
    return;
  }

  const initialAttendancePercent = totalLecturesInput > 0 ? ((attendedLecturesInput / totalLecturesInput) * 100).toFixed(2) : "N/A";

  let analysisDate = new Date(asOfDate);
  analysisDate.setDate(analysisDate.getDate() + 1);

  let projectedTotal = totalLecturesInput;
  let projectedAttended = attendedLecturesInput;
  let totalFutureWorkingDays = 0;
  let output = "";

  while (analysisDate <= endDate) {

    const dayOfWeek = analysisDate.getDay();
    const formattedDate = analysisDate.toISOString().split('T')[0];

    if (dayOfWeek >= 1 && dayOfWeek <= workingDays) {

      if (holidays.includes(formattedDate)) {

        output += `<p><strong>${analysisDate.toDateString()}:</strong> Holiday 🎉</p>`;

      } else {

        projectedTotal += lecturesPerDay;
        projectedAttended += lecturesPerDay;
        totalFutureWorkingDays++;

        const attendancePercent = ((projectedAttended / projectedTotal) * 100).toFixed(2);

        output += `<p><strong>${analysisDate.toDateString()}:</strong> Attendance will be ${attendancePercent}%</p>`;
      }

    } else {

      output += `<p><strong>${analysisDate.toDateString()}:</strong> Weekend ⛱️</p>`;
    }

    analysisDate.setDate(analysisDate.getDate() + 1);
  }

  const finalAttendance = ((projectedAttended / projectedTotal) * 100).toFixed(2);

  resultDiv.innerHTML = `
    <p><strong>Attendance on ${asOfDate.toDateString()}:</strong> ${initialAttendancePercent}%</p>
    <p><strong>Projected Attendance on ${endDate.toDateString()}:</strong> ${finalAttendance}%</p>
    <p><strong>Total Future Working Days:</strong> ${totalFutureWorkingDays}</p>
    <hr>
    ${output}
  `;
}