class Student {
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, g1, g2, g3, attend) {
        if (name.trim() === "") throw new Error("اكتب اسم الطالب الأول!");
        this.name = name.trim();
        
        this.grade1 = g1;
        this.grade2 = g2;
        this.grade3 = g3;
        this.attendance = attend;
    }

    // Validation for grades
    set grade1(val) {
        let n = Number(val);
        if (val === "" || isNaN(n) || n < 0 || n > 100) throw new Error("درجة المادة 1 غلط، لازم من 0 لـ 100");
        this.#grade1 = n;
    }
    get grade1() { return this.#grade1; }

    set grade2(val) {
        let n = Number(val);
        if (val === "" || isNaN(n) || n < 0 || n > 100) throw new Error("درجة المادة 2 غلط، لازم من 0 لـ 100");
        this.#grade2 = n;
    }
    get grade2() { return this.#grade2; }

    set grade3(val) {
        let n = Number(val);
        if (val === "" || isNaN(n) || n < 0 || n > 100) throw new Error("درجة المادة 3 غلط، لازم من 0 لـ 100");
        this.#grade3 = n;
    }
    get grade3() { return this.#grade3; }

    // الشرط بتاع الحضور 60%
    set attendance(val) {
        let n = Number(val);
        if (val === "" || isNaN(n)) throw new Error("اكتب نسبة الحضور!");
        if (n < 0 || n > 100) throw new Error("نسبة الحضور لازم تكون بين 0 و 100");
        if (n < 60) throw new Error("الطالب ده غيابه كتير، لازم الحضور 60% على الأقل");
        this.#attendance = n;
    }
    get attendance() { return this.#attendance; }

    // حساب المتوسط
    calculateAverage() {
        let total = this.#grade1 + this.#grade2 + this.#grade3;
        return total / 3;
    }

    // تحديد التقدير (حسب التقسيمة الجديدة)
    getGradeStatus() {
        let avg = this.calculateAverage();
        
        if (avg >= 90) {
            return "امتياز";
        } else if (avg >= 80) {
            return "جيد جداً";
        } else if (avg >= 60) {
            return "جيد";
        } else if (avg >= 50) {
            return "مقبول";
        } else if (avg >= 40 && avg <= 49.9) {
            return "متعثر"; // دول اللي لجنة الرأفة هتظبطهم
        } else {
            return "راسب";
        }
    }
}

// --- ربط العناصر بالـ HTML ---
let studentsList = []; 

const nameInput = document.getElementById("studentName");
const g1Input = document.getElementById("grade1");
const g2Input = document.getElementById("grade2");
const g3Input = document.getElementById("grade3");
const attendInput = document.getElementById("attendance");

const addBtn = document.getElementById("addStudentBtn");
const committeeBtn = document.getElementById("committeeBtn");

const errorDiv = document.getElementById("errorBox");
const listDiv = document.getElementById("studentsListBox");
const reportDiv = document.getElementById("reportBox");

// دالة لعرض الطلاب
function displayStudents() {
    if (studentsList.length === 0) {
        listDiv.innerHTML = "<p class='text-muted'>لسه مفيش طلاب اتضافوا..</p>";
        return;
    }

    let html = "";
    for (let i = 0; i < studentsList.length; i++) {
        let student = studentsList[i];
        let avg = student.calculateAverage().toFixed(2);
        let status = student.getGradeStatus();
        
        // لو متعثر نغير لون الكارت
        let cssClass = (status === "متعثر") ? "student-item weak" : "student-item";

        html += `
            <div class="${cssClass}">
                <b>${i + 1}. ${student.name}</b> <br>
                المتوسط: ${avg}% | الحضور: ${student.attendance}% <br>
                التقدير: <b>${status}</b>
            </div>
        `;
    }
    listDiv.innerHTML = html;
}

// زرار الإضافة
addBtn.addEventListener("click", function() {
    errorDiv.classList.add("d-none"); 

    try {
        let newStudent = new Student(
            nameInput.value,
            g1Input.value,
            g2Input.value,
            g3Input.value,
            attendInput.value
        );

        studentsList.push(newStudent);
        displayStudents();

        nameInput.value = "";
        g1Input.value = "";
        g2Input.value = "";
        g3Input.value = "";
        attendInput.value = "";

    } catch (err) {
        errorDiv.innerText = "خطأ: " + err.message;
        errorDiv.classList.remove("d-none");
    }
});

// زرار لجنة الرأفة
committeeBtn.addEventListener("click", function() {
    errorDiv.classList.add("d-none");

    if (studentsList.length === 0) {
        errorDiv.innerText = "مفيش طلاب أصلاً عشان اللجنة تشتغل!";
        errorDiv.classList.remove("d-none");
        return;
    }

    let weakStudents = studentsList.filter(function(s) {
        let avg = s.calculateAverage();
        return avg >= 40 && avg <= 49.9;
    });

    if (weakStudents.length === 0) {
        reportDiv.innerHTML = "<div class='alert alert-success'>الحمد لله، مفيش طلاب متعثرين!</div>";
        return;
    }

    let newAverages = weakStudents.map(function(s) {
        return s.calculateAverage() + 5;
    });

    let sum = 0;
    for (let i = 0; i < newAverages.length; i++) {
        sum += newAverages[i];
    }
    let overallAvg = (sum / weakStudents.length).toFixed(2);

    let reportHtml = `<h5 class="mb-3">عدد الطلاب المتعثرين اللي اتظبطوا: ${weakStudents.length}</h5>`;
    
    for (let i = 0; i < weakStudents.length; i++) {
        let s = weakStudents[i];
        reportHtml += `
            <div class="report-item">
                ${s.name} -> المتوسط كان: ${s.calculateAverage().toFixed(2)}% وبقى: <b>${newAverages[i].toFixed(2)}%</b>
            </div>
        `;
    }

    reportHtml += `<hr><h5 class="text-center">المتوسط العام بتاعهم بعد الرأفة: <span class="badge bg-primary">${overallAvg}%</span></h5>`;

    reportDiv.innerHTML = `<div class="alert alert-warning">${reportHtml}</div>`;
});
