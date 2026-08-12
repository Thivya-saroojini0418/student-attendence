// Get students from browser storage
let students = JSON.parse(localStorage.getItem("students")) || [];

// Get attendance from browser storage
let attendance = JSON.parse(localStorage.getItem("attendance")) || {};

// Set today's date
document.getElementById("attendanceDate").value =
    new Date().toISOString().split("T")[0];


// Add a new student
function addStudent() {

    const name = document.getElementById("studentName").value.trim();
    const rollNumber = document.getElementById("rollNumber").value.trim();

    if (name === "" || rollNumber === "") {
        alert("Please enter student name and roll number.");
        return;
    }

    // Check duplicate roll number
    const existingStudent = students.find(
        student => student.rollNumber === rollNumber
    );

    if (existingStudent) {
        alert("Roll number already exists.");
        return;
    }

    const student = {
        id: Date.now(),
        name: name,
        rollNumber: rollNumber
    };

    students.push(student);

    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );

    document.getElementById("studentName").value = "";
    document.getElementById("rollNumber").value = "";

    displayStudents();
    displayReport();

    alert("Student added successfully!");
}


// Display students in attendance table
function displayStudents() {

    const table = document.getElementById("studentTable");

    table.innerHTML = "";

    if (students.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4">
                    No students added yet.
                </td>
            </tr>
        `;

        return;
    }

    students.forEach((student, index) => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>

            <td>${student.rollNumber}</td>

            <td>${student.name}</td>

            <td>
                <select
                    class="status"
                    id="status-${student.id}"
                >
                    <option value="Present">
                        Present
                    </option>

                    <option value="Absent">
                        Absent
                    </option>
                </select>
            </td>
        `;

        table.appendChild(row);
    });
}


// Save attendance
function saveAttendance() {

    const selectedDate =
        document.getElementById("attendanceDate").value;

    if (selectedDate === "") {
        alert("Please select a date.");
        return;
    }

    if (students.length === 0) {
        alert("Please add students first.");
        return;
    }

    if (!attendance[selectedDate]) {
        attendance[selectedDate] = {};
    }

    students.forEach(student => {

        const status =
            document.getElementById(
                `status-${student.id}`
            ).value;

        attendance[selectedDate][student.id] = status;
    });

    localStorage.setItem(
        "attendance",
        JSON.stringify(attendance)
    );

    displayReport();

    alert("Attendance saved successfully!");
}


// Display attendance report
function displayReport() {

    const table = document.getElementById("reportTable");

    table.innerHTML = "";

    if (students.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6">
                    No students available.
                </td>
            </tr>
        `;

        return;
    }

    students.forEach(student => {

        let totalDays = 0;
        let presentDays = 0;
        let absentDays = 0;

        // Check all dates
        Object.keys(attendance).forEach(date => {

            if (attendance[date][student.id]) {

                totalDays++;

                if (
                    attendance[date][student.id]
                    === "Present"
                ) {
                    presentDays++;
                }

                if (
                    attendance[date][student.id]
                    === "Absent"
                ) {
                    absentDays++;
                }
            }
        });

        let percentage = 0;

        if (totalDays > 0) {
            percentage =
                (presentDays / totalDays) * 100;
        }

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${student.rollNumber}</td>

            <td>${student.name}</td>

            <td>${totalDays}</td>

            <td class="present">
                ${presentDays}
            </td>

            <td class="absent">
                ${absentDays}
            </td>

            <td class="percentage">
                ${percentage.toFixed(2)}%
            </td>
        `;

        table.appendChild(row);
    });
}


// Load existing attendance when date changes
document.getElementById("attendanceDate")
    .addEventListener("change", function () {

        const selectedDate = this.value;

        students.forEach(student => {

            const select =
                document.getElementById(
                    `status-${student.id}`
                );

            if (!select) {
                return;
            }

            if (
                attendance[selectedDate] &&
                attendance[selectedDate][student.id]
            ) {

                select.value =
                    attendance[selectedDate][student.id];

            } else {

                select.value = "Present";
            }
        });
    });


// Display data when page opens
displayStudents();
displayReport();