
// API URL
const pathParts = window.location.pathname.split("/").filter(Boolean);
const contextPath = pathParts.length > 0 ? "/" + pathParts[0] : "";

const API_URL = `${contextPath}/api/students`;

// Global Variables
let allStudents = [];
let courseChart = null;
let semesterChart = null;
let searchTimeout;

// HTML Elements
const studentModal = document.getElementById("studentModal");
const profileModal = document.getElementById("profileModal");
const studentForm = document.getElementById("studentForm");
const studentsTableBody = document.getElementById("studentsTableBody");
const searchInput = document.getElementById("searchInput");
const toast = document.getElementById("toast");

// Load students when page opens
document.addEventListener("DOMContentLoaded", function () {

    loadStudents();

    document.getElementById("openAddStudent")
        .addEventListener("click", openAddModal);

    document.getElementById("openAddStudent2")
        .addEventListener("click", openAddModal);

    document.getElementById("sidebarAddStudent")
        .addEventListener("click", function (event) {
            event.preventDefault();
            openAddModal();
        });

    document.getElementById("closeModal")
        .addEventListener("click", closeModal);

    document.getElementById("cancelModal")
        .addEventListener("click", closeModal);

    document.getElementById("closeProfileModal")
        .addEventListener("click", closeProfileModal);

    document.getElementById("profileDoneBtn")
        .addEventListener("click", closeProfileModal);

    // Close profile when clicking outside the profile card
    profileModal.addEventListener("click", function (event) {
        if (event.target === profileModal) {
            closeProfileModal();
        }
    });

    // Close profile using Escape key
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeProfileModal();
            closeModal();
        }
    });

    studentForm.addEventListener("submit", saveStudent);

    searchInput.addEventListener("input", searchStudents);

    studentsTableBody.addEventListener("click", handleTableActions);
});


// Load all students from database
async function loadStudents() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        allStudents = await response.json();

        displayStudents(allStudents);

        updateDashboard(allStudents);

    } catch (error) {

        showToast(error.message, true);

        studentsTableBody.innerHTML =
            '<tr><td colspan="7" class="empty-message">Unable to load student records.</td></tr>';
    }
}


// Display students in table
function displayStudents(students) {

    if (!students || students.length === 0) {

        studentsTableBody.innerHTML =
            '<tr><td colspan="7" class="empty-message">No students found.</td></tr>';

        document.getElementById("visibleStudents").textContent = "0";

        return;
    }

    let rows = "";

    students.forEach(function (student) {

        rows += `
            <tr>
                <td>${escapeHTML(student.id)}</td>

                <td>${escapeHTML(student.name)}</td>

                <td>${escapeHTML(student.email)}</td>

                <td>${escapeHTML(student.phone || "-")}</td>

                <td>${escapeHTML(student.course)}</td>

                <td>${escapeHTML(student.semester)}</td>

                <td>

                    <button
                        class="view-btn"
                        data-action="view"
                        data-id="${escapeHTML(student.id)}">
                        View
                    </button>

                    <button
                        class="edit-btn"
                        data-action="edit"
                        data-id="${escapeHTML(student.id)}">
                        Edit
                    </button>

                    <button
                        class="delete-btn"
                        data-action="delete"
                        data-id="${escapeHTML(student.id)}">
                        Delete
                    </button>

                </td>
            </tr>
        `;
    });

    studentsTableBody.innerHTML = rows;

    document.getElementById("visibleStudents").textContent =
        students.length;
}


// Update dashboard statistics
function updateDashboard(students) {

    // Total students
    document.getElementById("totalStudents").textContent =
        students.length;

    // Count students course-wise
    const courseCounts = {};

    students.forEach(function (student) {

        const course = student.course || "Unspecified";

        if (courseCounts[course]) {
            courseCounts[course]++;
        } else {
            courseCounts[course] = 1;
        }
    });

    // Total courses
    document.getElementById("totalCourses").textContent =
        Object.keys(courseCounts).length;

    // Count active semesters
    const activeSemesters = new Set();

    students.forEach(function (student) {

        const semester = Number(student.semester);

        if (semester >= 1 && semester <= 8) {
            activeSemesters.add(semester);
        }
    });

    document.getElementById("activeSemesters").textContent =
        activeSemesters.size;

    // Prepare semester statistics
    const semesterCounts = {};

    for (let i = 1; i <= 8; i++) {
        semesterCounts["Semester " + i] = 0;
    }

    students.forEach(function (student) {

        const semester = Number(student.semester);

        if (semester >= 1 && semester <= 8) {
            semesterCounts["Semester " + semester]++;
        }
    });

    // Update graphical statistics
    updateStatisticsCharts(courseCounts, semesterCounts);
}


// Create and update dashboard charts
function updateStatisticsCharts(courseCounts, semesterCounts) {

    if (typeof Chart === "undefined") {

        console.error("Chart.js library failed to load.");

        return;
    }

    // Course Chart
    const courseCanvas = document.getElementById("courseChart");

    const courseLabels = Object.keys(courseCounts);
    const courseValues = Object.values(courseCounts);

    const colors = [
        "#5278e8",
        "#8a63d2",
        "#2aab70",
        "#e9a23b",
        "#e56b6f",
        "#20a4b8",
        "#65758b",
        "#b06ab3"
    ];

    if (courseChart) {
        courseChart.destroy();
    }

    courseChart = new Chart(courseCanvas, {

        type: "doughnut",

        data: {

            labels: courseLabels.length > 0
                ? courseLabels
                : ["No students"],

            datasets: [{

                label: "Students",

                data: courseValues.length > 0
                    ? courseValues
                    : [1],

                backgroundColor: courseLabels.length > 0
                    ? courseLabels.map(function (course, index) {
                        return colors[index % colors.length];
                    })
                    : ["#e8edf5"],

                borderWidth: 2,

                borderColor: "#ffffff",

                hoverOffset: 8
            }]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                },

                tooltip: {

                    callbacks: {

                        label: function (context) {

                            if (courseLabels.length === 0) {
                                return "No student records";
                            }

                            return context.label + ": " +
                                context.raw + " students";
                        }
                    }
                }
            }
        }
    });


    // Semester Chart
    const semesterCanvas =
        document.getElementById("semesterChart");

    if (semesterChart) {
        semesterChart.destroy();
    }

    semesterChart = new Chart(semesterCanvas, {

        type: "bar",

        data: {

            labels: Object.keys(semesterCounts),

            datasets: [{

                label: "Students",

                data: Object.values(semesterCounts),

                backgroundColor: "#5278e8",

                borderRadius: 7,

                maxBarThickness: 42
            }]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                }
            },

            scales: {

                x: {
                    grid: {
                        display: false
                    }
                },

                y: {

                    beginAtZero: true,

                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}


// Open Add Student Modal
function openAddModal() {

    studentForm.reset();

    document.getElementById("studentId").value = "";

    document.getElementById("formTitle").textContent =
        "Add New Student";

    document.getElementById("submitStudent").textContent =
        "Save Student";

    studentModal.classList.add("show");
}


// Close Add/Edit Modal
function closeModal() {

    studentModal.classList.remove("show");
}


// Save or Update Student
async function saveStudent(event) {

    event.preventDefault();

    const id = document.getElementById("studentId").value;

    const student = {

        name: document.getElementById("studentName").value.trim(),

        email: document.getElementById("studentEmail").value.trim(),

        phone: document.getElementById("studentPhone").value.trim(),

        course: document.getElementById("studentCourse").value,

        semester: Number(
            document.getElementById("studentSemester").value
        )
    };

    if (
        !student.name ||
        !student.email ||
        !student.course ||
        !student.semester
    ) {

        showToast("Please fill all required fields", true);

        return;
    }

    try {

        const url = id ? `${API_URL}/${id}` : API_URL;

        const method = id ? "PUT" : "POST";

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(student)
        });

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.error || "Unable to save student"
            );
        }

        showToast(
            id
                ? "Student updated successfully!"
                : "Student added successfully!"
        );

        closeModal();

        studentForm.reset();

        searchInput.value = "";

        await loadStudents();

    } catch (error) {

        showToast(error.message, true);
    }
}


// Handle View, Edit and Delete Buttons
async function handleTableActions(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const id = button.dataset.id;

    const action = button.dataset.action;

    if (action === "view") {
        await viewStudentProfile(id);
    }

    if (action === "edit") {
        await editStudent(id);
    }

    if (action === "delete") {
        await deleteStudent(id);
    }
}


// View Individual Student Profile
async function viewStudentProfile(id) {

    try {

        const response = await fetch(`${API_URL}/${id}`);

        const student = await response.json();

        if (!response.ok) {

            throw new Error(
                student.error || "Unable to load student profile"
            );
        }

        // Set profile name
        document.getElementById("profileName").textContent =
            student.name || "Student";

        // Set profile avatar
        document.getElementById("profileAvatar").textContent =
            student.name
                ? student.name.trim().charAt(0).toUpperCase()
                : "S";

        // Set student ID
        document.getElementById("profileId").textContent =
            "Student ID: " + student.id;

        // Set profile details
        document.getElementById("profileCourseHeading").textContent =
            student.course || "Course not available";

        document.getElementById("profileEmail").textContent =
            student.email || "Not available";

        document.getElementById("profilePhone").textContent =
            student.phone || "Not available";

        document.getElementById("profileCourse").textContent =
            student.course || "Not available";

        document.getElementById("profileSemester").textContent =
            student.semester
                ? "Semester " + student.semester
                : "Not available";

        document.getElementById("profileCreatedAt").textContent =
            formatRegistrationDate(student.createdAt);

        // Open profile modal
        profileModal.classList.add("show");

    } catch (error) {

        showToast(error.message, true);
    }
}


// Format student registration date
function formatRegistrationDate(dateValue) {

    if (!dateValue) {
        return "Not available";
    }

    const date = new Date(
        String(dateValue).replace(" ", "T")
    );

    if (isNaN(date.getTime())) {
        return dateValue;
    }

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}


// Close Individual Student Profile
function closeProfileModal() {

    profileModal.classList.remove("show");
}


// Edit Student
async function editStudent(id) {

    try {

        const response = await fetch(`${API_URL}/${id}`);

        const student = await response.json();

        if (!response.ok) {

            throw new Error(
                student.error || "Unable to find student"
            );
        }

        document.getElementById("studentId").value =
            student.id;

        document.getElementById("studentName").value =
            student.name;

        document.getElementById("studentEmail").value =
            student.email;

        document.getElementById("studentPhone").value =
            student.phone || "";

        document.getElementById("studentCourse").value =
            student.course;

        document.getElementById("studentSemester").value =
            student.semester;

        document.getElementById("formTitle").textContent =
            "Edit Student";

        document.getElementById("submitStudent").textContent =
            "Update Student";

        studentModal.classList.add("show");

    } catch (error) {

        showToast(error.message, true);
    }
}


// Delete Student
async function deleteStudent(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.error || "Unable to delete student"
            );
        }

        showToast("Student deleted successfully!");

        searchInput.value = "";

        await loadStudents();

    } catch (error) {

        showToast(error.message, true);
    }
}


// Search Students
function searchStudents() {

    clearTimeout(searchTimeout);

    searchTimeout = setTimeout(async function () {

        const keyword = searchInput.value.trim();

        if (keyword === "") {

            displayStudents(allStudents);

            return;
        }

        try {

            const response = await fetch(
                `${API_URL}?search=${encodeURIComponent(keyword)}`
            );

            if (!response.ok) {
                throw new Error("Search failed");
            }

            const students = await response.json();

            displayStudents(students);

        } catch (error) {

            showToast(error.message, true);
        }

    }, 300);
}


// Show Notification
function showToast(message, isError = false) {

    toast.textContent = message;

    toast.className = isError
        ? "toast show error"
        : "toast show";

    setTimeout(function () {

        toast.className = "toast";

    }, 3000);
}


// Escape HTML content
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function (character) {

        const characters = {

            "&": "&amp;",

            "<": "&lt;",

            ">": "&gt;",

            '"': "&quot;",

            "'": "&#39;"
        };

        return characters[character];
    });
}
