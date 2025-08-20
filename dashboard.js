// Updated dashboard.js with dynamic filter binding and PDF export using jsPDF via CDN

document.addEventListener("DOMContentLoaded", () => {
  fetchBranches();
  fetchMinorCourses();
});

const branchesList = ["CSE", "IT", "AIML", "AIDS", "ECE", "EEE", "MECH", "CIVIL"];

let currentBranch = "";
let currentMinorCourse = "";
let allStudents = [];

function fetchBranches() {
  fetch("dashboard.php?action=summary")
    .then((res) => res.json())
    .then((data) => {
      const branchData = {};
      data.forEach((row) => (branchData[row.branch] = row.count));

      const container = document.querySelector(".branch-cards-container");
      container.innerHTML = "";

      branchesList.forEach((branch) => {
        const count = branchData[branch] || 0;

        const card = document.createElement("div");
        card.className = "branch-card";
        card.innerHTML = `
          <div class="branch-card-title">${branch}</div>
          <div class="branch-card-count">${count}</div>
          <div>Registered</div>
        `;
        card.addEventListener("click", () => showStudents(branch));
        container.appendChild(card);
      });
    })
    .catch((e) => console.error("Error loading branch summary:", e));
}

function fetchMinorCourses() {
  fetch("dashboard.php?action=minor_summary")
    .then((res) => res.json())
    .then((data) => {
      const minorData = {};
      data.forEach((row) => (minorData[row.minor_course] = row.count));

      const container = document.querySelector(".minor-cards-container");
      container.innerHTML = "";

      Object.entries(minorData).forEach(([course, count]) => {
        const card = document.createElement("div");
        card.className = "minor-card";
        card.innerHTML = `
          <div class="branch-card-title">${escapeHTML(course)}</div>
          <div class="branch-card-count">${count}</div>
          <div>Students</div>
        `;
        card.addEventListener("click", () => showMinorStudents(course));
        container.appendChild(card);
      });
    })
    .catch((e) => console.error("Error loading minor course summary:", e));
}

function showStudents(branch) {
  currentBranch = branch;
  currentMinorCourse = "";
  showModal("Registered Students - " + branch);
  fetch(`dashboard.php?action=students&branch=${encodeURIComponent(branch)}`)
    .then((res) => res.json())
    .then((data) => {
      allStudents = data;
      populateFilter("minor_course", data);
      applyFilter();
    })
    .catch((err) => {
      console.error("Failed to load students for", branch, err);
      displayError();
    });
}

function showMinorStudents(course) {
  currentBranch = "";
  currentMinorCourse = course;
  showModal("Students in Minor Course - " + course);
  fetch(`dashboard.php?action=students_by_minor&course=${encodeURIComponent(course)}`)
    .then((res) => res.json())
    .then((data) => {
      allStudents = data;
      populateFilter("branch", data);
      applyMinorCourseFilter();
    })
    .catch((err) => {
      console.error("Failed to load students for minor course", course, err);
      displayError();
    });
}

function showModal(title) {
  document.getElementById("modal-overlay").style.display = "block";
  document.getElementById("student-modal").style.display = "block";
  document.getElementById("branch-title").textContent = title;
  document.querySelector("#students-list thead tr").innerHTML = "";
  document.querySelector("#students-list tbody").innerHTML = '<tr><td colspan="5">Loading...</td></tr>';
}

function displayError() {
  document.querySelector("#students-list tbody").innerHTML = '<tr><td colspan="5">Failed to load student data.</td></tr>';
}

function populateFilter(key, data) {
  const filterSelect = document.getElementById("minor-filter");
  const uniqueValues = [...new Set(data.map((stu) => stu[key]))];
  filterSelect.innerHTML = `<option value="all">All</option>`;
  uniqueValues.forEach((val) => {
    filterSelect.innerHTML += `<option value="${escapeHTML(val)}">${escapeHTML(val)}</option>`;
  });

  if (key === "minor_course") {
    filterSelect.onchange = applyFilter;
  } else if (key === "branch") {
    filterSelect.onchange = applyMinorCourseFilter;
  }
}

function applyFilter() {
  const selectedCourse = document.getElementById("minor-filter").value;
  const filtered = selectedCourse === "all" ? allStudents : allStudents.filter((stu) => stu.minor_course === selectedCourse);
  renderTable(filtered, ["name", "regno", "email", "phone", "minor_course"], ["Name", "Roll No", "Email", "Phone", "Minor Course"]);
}

function applyMinorCourseFilter() {
  const selectedBranch = document.getElementById("minor-filter").value;
  const filtered = selectedBranch === "all" ? allStudents : allStudents.filter((stu) => stu.branch === selectedBranch);
  renderTable(filtered, ["name", "regno", "email", "phone", "branch"], ["Name", "Roll No", "Email", "Phone", "Branch"]);
}

function renderTable(data, keys, headers) {
  const thead = document.querySelector("#students-list thead tr");
  const tbody = document.querySelector("#students-list tbody");

  thead.innerHTML = headers.map((h) => `<th>${escapeHTML(h)}</th>`).join("");

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${keys.length}">No students found.</td></tr>`;
    return;
  }
  tbody.innerHTML = "";
  data.forEach((stu) => {
    const tr = document.createElement("tr");
    tr.innerHTML = keys.map((k) => `<td>${escapeHTML(stu[k])}</td>`).join("");
    tbody.appendChild(tr);
  });
}

function hideModal() {
  document.getElementById("modal-overlay").style.display = "none";
  document.getElementById("student-modal").style.display = "none";
  currentBranch = "";
  currentMinorCourse = "";
  allStudents = [];
}

function escapeHTML(str) {
  return String(str || "").replace(/[&<>"']/g, (match) => {
    const escapeMap = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return escapeMap[match];
  });
}

function logout() {
  window.location.href = "adminlogin.html";
}

function exportToExcel() {
  if (!currentBranch && !currentMinorCourse) {
    alert("No data context selected.");
    return;
  }
  const query = currentBranch ? `branch=${encodeURIComponent(currentBranch)}` : `course=${encodeURIComponent(currentMinorCourse)}`;
  window.location.href = `export_excel.php?${query}`;
}

function exportToPDF() {
  const doc = new window.jspdf.jsPDF("p", "pt", "a4");
  const img = new Image();

  // if dashboard.html and head.jpg are in the same folder
  img.src = "./head.jpg";
  img.crossOrigin = "anonymous"; // helps if hosted online

  img.onload = function () {
    doc.addImage(img, "JPEG", 20, 10, 550, 80);

    let startY = 110;
    doc.setFontSize(14);
    doc.setTextColor(40);

    const pageWidth = doc.internal.pageSize.getWidth();

    // Add dynamic title based on current filter
    if (currentBranch) {
      doc.text(
        `List of students opted for Minor From ${currentBranch}`,
        pageWidth / 2,
        startY,
        { align: "center" }
      );
    } else if (currentMinorCourse) {
      doc.text(
        `List of Students opted for Minor in ${currentMinorCourse}`,
        pageWidth / 2,
        startY,
        { align: "center" }
      );
    } else {
      doc.text("Student Data", pageWidth / 2, startY, { align: "center" });
    }

    // Additional info line below header (adjust Y as needed)
    doc.text("AY:2025-26", pageWidth / 2, startY + 18, { align: "center" });

    startY += 40; // increase vertical position before table

    const headers = Array.from(document.querySelectorAll("#students-list thead th"))
      .map((th) => th.textContent);
    const rows = Array.from(document.querySelectorAll("#students-list tbody tr"))
      .map((tr) => Array.from(tr.querySelectorAll("td")).map((td) => td.textContent));

    doc.autoTable({
      head: [headers],
  body: rows,
  startY: startY,
  headStyles: { fillColor: [74, 93, 181] },
  styles: {
    fontSize: 10,
    overflow: 'linebreak',
  },
  columnStyles: {
    2: { // assuming email is the 3rd column (0-indexed)
      cellWidth: 200,
      overflow: 'linebreak',
    },
  },
  theme: "grid",

    });

    doc.save("students.pdf");
  };

  img.onerror = function () {
    alert(
      "❌ Could not load head.jpg — check if it is in the same folder as dashboard.html and accessible in browser."
    );
  };
}

// ✅ Expose functions globally so HTML can access them
window.hideModal = hideModal;
window.exportToPDF = exportToPDF;
window.exportToExcel = exportToExcel;
window.logout = logout;
window.applyFilter = applyFilter;
window.applyMinorCourseFilter = applyMinorCourseFilter;
