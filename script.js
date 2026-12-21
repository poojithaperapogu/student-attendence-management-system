
let students = JSON.parse(localStorage.getItem("students")) || [];

let attendance = JSON.parse(localStorage.getItem("attendance")) || {};

const dateInput = document.getElementById("attendanceDate");

dateInput.value = new Date().toLocaleDateString("en-CA");

function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

function getToday() {
    return dateInput.value;
}

function addStudent() {
    const name = document.getElementById("name").value.trim();
    const roll = document.getElementById("roll").value.trim();
    const course = document.getElementById("course").value.trim();

    if (!name || !roll || !course) {
        alert("Please fill all fields!");
        return;
    }

    if (students.some(s => s.roll.toLowerCase() === roll.toLowerCase())) {
        alert("Roll number already exists!");
        return;
    }

    students.push({
        id: Date.now(),
        name,
        roll,
        course
    });

    saveData();

    document.getElementById("name").value = "";
    document.getElementById("roll").value = "";
    document.getElementById("course").value = "";

    displayStudents();
}

function markAttendance(id, status) {
    const date = getToday();

    if (!attendance[date]) {
        attendance[date] = {};
    }

    attendance[date][id] = status;

    saveData();
    displayStudents();
}

function deleteStudent(id) {
    if (!confirm("Delete this student?")) return;

    students = students.filter(s => s.id !== id);

    Object.keys(attendance).forEach(date => {
        delete attendance[date][id];
    });

    saveData();
    displayStudents();
}

function displayStudents() {
    const list = document.getElementById("studentList");
    const search = document.getElementById("search").value.toLowerCase();

    list.innerHTML = "";

    let present = 0;
    let absent = 0;

    students.forEach(student => {
        const status = attendance[getToday()]?.[student.id];

        if (status === "Present") present++;
        if (status === "Absent") absent++;

        if (
            !student.name.toLowerCase().includes(search) &&
            !student.roll.toLowerCase().includes(search) &&
            !student.course.toLowerCase().includes(search)
        ) return;

        const row = document.createElement("tr");

        const values = [
            student.roll,
            student.name,
            student.course
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        statusCell.className = "status";
        statusCell.textContent = status || "Not Marked";
        statusCell.style.color =
            status === "Present" ? "green" :
            status === "Absent" ? "red" : "#64748b";

        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        ["Present", "Absent"].forEach(value => {
            const button = document.createElement("button");
            button.textContent = value;
            button.className =
                value === "Present" ? "present-btn" : "absent-btn";

            button.style.marginRight = "5px";
            button.onclick = () => markAttendance(student.id, value);
            actionCell.appendChild(button);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = () => deleteStudent(student.id);

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        list.appendChild(row);
    });

    document.getElementById("total").textContent = students.length;
    document.getElementById("present").textContent = present;
    document.getElementById("absent").textContent = absent;
}

dateInput.addEventListener("change", displayStudents);

displayStudents();
