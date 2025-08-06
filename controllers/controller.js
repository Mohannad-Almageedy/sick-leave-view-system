// تحديد إعدادات Supabase
const supabaseConfig = {
    url: 'https://esycwvbjnxpddsmvukza.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVzeWN3dmJqbnhwZGRzbXZ1a3phIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyODA5MzcsImV4cCI6MjA2ODg1NjkzN30.SYzajVTt03s7epNBS1kMyHwh3gamMpqnWFzbAz2-VQc'
};

// تهيئة عميل Supabase
let supabaseClient;

// تهيئة Supabase عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function () {
    if (typeof supabase !== 'undefined') {
        const { createClient } = supabase;
        supabaseClient = createClient(supabaseConfig.url, supabaseConfig.anonKey);
        console.log('Supabase client initialized');
    } else {
        console.error('Supabase library not loaded');
    }
});

// تحميل بيانات الإجازات من Supabase
async function fetchLeaveData() {
    try {
        if (!supabaseClient) {
            console.warn('Supabase client not initialized, using fallback data');
            return getFallbackData();
        }

        const { data, error } = await supabaseClient
            .from("medical_records") // ✅ استخدم الجدول الجديد
            .select("*");

        if (error) throw error;

        // تحويل البيانات إلى تنسيق JSON المناسب
        const formattedData = {};
        data.forEach(record => {
            formattedData[record.record_id] = {
                idNumber: record.id_number,
                name: record.name,
                entryDate: record.entry_date,
                exitDate: record.exit_date,
                reportDate: record.report_date,
                days: record.days,
                doctor: record.doctor,
                jobTitle: record.job_title
            };
        });
        return formattedData;

    } catch (error) {
        console.error("حدث خطأ في جلب البيانات من Supabase:", error);
        console.warn("استخدام البيانات الاحتياطية");
        return getFallbackData();
    }
}

// بيانات احتياطية
function getFallbackData() {
    return {
        "GSL24082550356": {
            "idNumber": "1085567517",
            "name": "عبدالعزيز عبدالله ادريس منديلي",
            "entryDate": "01-03-2025",
            "exitDate": "01-03-2025",
            "reportDate": "01-03-2025",
            "days": 1,
            "doctor": "احمد عبدالعزيز السلمي",
            "jobTitle": "طبيب عام"
        },
        "GSL24082550422": {
            "idNumber": "1085567517",
            "name": "عبدالعزيز عبدالله ادريس منديلي",
            "entryDate": "05-03-2025",
            "exitDate": "05-03-2025",
            "reportDate": "05-03-2025",
            "days": 1,
            "doctor": "احمد عبدالعزيز السلمي",
            "jobTitle": "طبيب عام"
        }
    };
}

function toggleMobileNav() {
    const mobileNav = document.getElementById("mobileNav");
    mobileNav.style.display = mobileNav.style.display === "flex" ? "none" : "flex";
}

// التحقق من الإجازة
async function handleCheckLeave() {
      event.preventDefault();
    const leaveNumber = document.getElementById("leaveNumber").value.trim();
    const idNumber = document.getElementById("idNumber").value.trim();
    const resultDiv = document.getElementById("result");

    resultDiv.innerHTML = "";

    if (!leaveNumber || !idNumber) {
        resultDiv.innerHTML = "<p style='color: red;'>ادخل رمز الخدمة ورقم الهوية.</p>";
        return;
    }

    resultDiv.innerHTML = "<p style='color: blue;'>جاري البحث...</p>";

    const leaveData = await fetchLeaveData();
    if (!leaveData) {
        resultDiv.innerHTML = "<p style='color: red;'>خطأ في تحميل البيانات.</p>";
        return;
    }

    let found = false;

    for (const key in leaveData) {
        const leave = leaveData[key];
        if (key === leaveNumber && leave.idNumber === idNumber) {
            resultDiv.innerHTML = `
                <div class="result-box">
                    <p>الاسم:<br> <span>${leave.name}</span></p>
                    <p>تاريخ إصدار تقرير الإجازة: <br><span>${leave.reportDate}</span></p>
                    <p>تبدأ من: <br><span>${leave.entryDate}</span></p>
                    <p>وحتى:<br> <span>${leave.exitDate}</span></p>
                    <p>المدة بالأيام: <br><span>${leave.days}</span></p>
                    <p>اسم الطبيب: <br><span>${leave.doctor}</span></p>
                    <p>المسمى الوظيفي:<br> <span>${leave.jobTitle}</span></p>
                </div>
            `;
            found = true;
            break;
        }
        
    }

    if (!found) {
        resultDiv.innerHTML = "<p style='color: red;'>رقم الهوية خاطئ او لايوجد بيانات.</p>";
    }
}
