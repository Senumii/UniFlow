/* UniFlow - Academic Management System (Demo with localStorage) */

const DEMO_PASSWORD = '123';

/* Request types (student dropdown) – labels and base priority from keyword mapping */
const REQUEST_TYPE_LABELS = {
    timetable_issue: 'Timetable Issue',
    exam_related: 'Exam Related Issue',
    result_grade_inquiry: 'Result / Grade Inquiry',
    attendance_problem: 'Attendance Problem',
    assignment_related: 'Assignment Related Issue',
    payment_financial: 'Payment / Financial Issue',
    other_request: 'Other Request'
};

/* Keyword → Priority: Exam Related & Financial = URGENT; Schedule Conflict & Grade Issue = MEDIUM; Attendance & Other = LOW */
const REQUEST_PRIORITY = {
    timetable_issue: 'medium',      /* Schedule Conflict */
    exam_related: 'urgent',        /* Exam Related */
    result_grade_inquiry: 'medium', /* Grade Issue */
    attendance_problem: 'non_urgent', /* Attendance = LOW */
    assignment_related: 'medium',  /* Assignment – not in image, use MEDIUM */
    payment_financial: 'urgent',   /* Financial */
    other_request: 'non_urgent'    /* Other = LOW */
};

const PRIORITY_ORDER = { urgent: 0, medium: 1, non_urgent: 2 };

/* If no admin reply within this many days, request is auto-pushed to top priority */
const ESCALATION_DAYS = 3;

function getEffectivePriority(req) {
    var base = REQUEST_PRIORITY[req.type] || 'non_urgent';
    var requestDate = req.date ? new Date(req.date) : new Date();
    var replies = getReplies().filter(function(r) { return r.requestId === req.id; });
    var hasReply = replies.length > 0;
    if (hasReply) return base;
    var now = new Date();
    var daysSince = (now - requestDate) / (24 * 60 * 60 * 1000);
    if (daysSince >= ESCALATION_DAYS) return 'urgent';
    return base;
}

const USERS = [
    { id: 'STU001', name: 'Senuri Perera', role: 'student' },
    { id: 'STU002', name: 'Nethmi Jayasinghe', role: 'student' },
    { id: 'LEC001', name: 'Dr. Kasun Silva', role: 'lecturer' },
    { id: 'LEC002', name: 'Ms. Thilini Fernando', role: 'lecturer' },
    { id: 'ADM001', name: 'Admin UOC', role: 'admin' }
];

const STUDENTS = [
    { id: 'STU001', name: 'Senuri Perera', dob: '2002-05-15', enrollmentDate: '2021-09-01', program: 'BSc Computer Science', studentNumber: 'S2021001' },
    { id: 'STU002', name: 'Nethmi Jayasinghe', dob: '2003-01-22', enrollmentDate: '2022-09-01', program: 'BSc Mathematics', studentNumber: 'S2022002' }
];

const LECTURERS = [
    { id: 'LEC001', name: 'Dr. Kasun Silva', department: 'Computer Science', staffNumber: 'LEC001' },
    { id: 'LEC002', name: 'Ms. Thilini Fernando', department: 'Mathematics', staffNumber: 'LEC002' }
];

const DEFAULT_ROOMS = [
    { id: 'r1', name: 'Room 101', capacity: 50, building: 'Main Building' },
    { id: 'r2', name: 'Room 102', capacity: 40, building: 'Main Building' },
    { id: 'r3', name: 'Room 201', capacity: 60, building: 'Science Block' },
    { id: 'r4', name: 'Room 202', capacity: 45, building: 'Science Block' }
];

const DEFAULT_COURSES = [
    { code: 'CS101', name: 'Introduction to Programming', credits: 3, lecturerId: 'LEC001', lecturerName: 'Dr. Kasun Silva', roomId: 'r1', roomName: 'Room 101', schedule: 'Mon 10:00-12:00' },
    { code: 'CS201', name: 'Data Structures', credits: 4, lecturerId: 'LEC001', lecturerName: 'Dr. Kasun Silva', roomId: 'r2', roomName: 'Room 102', schedule: 'Wed 14:00-16:00' },
    { code: 'MATH101', name: 'Calculus I', credits: 3, lecturerId: 'LEC002', lecturerName: 'Ms. Thilini Fernando', roomId: 'r3', roomName: 'Room 201', schedule: 'Tue 09:00-11:00' }
];

const STUDENT_COURSES = {
    STU001: ['CS101', 'CS201', 'MATH101'],
    STU002: ['CS101', 'MATH101']
};

const RESULTS = {
    STU001: [
        { courseCode: 'CS101', courseName: 'Introduction to Programming', percentage: 85, grade: 'A' },
        { courseCode: 'CS201', courseName: 'Data Structures', percentage: 78, grade: 'B+' },
        { courseCode: 'MATH101', courseName: 'Calculus I', percentage: 82, grade: 'A-' }
    ],
    STU002: [
        { courseCode: 'CS101', courseName: 'Introduction to Programming', percentage: 72, grade: 'B' },
        { courseCode: 'MATH101', courseName: 'Calculus I', percentage: 88, grade: 'A' }
    ]
};

let currentUser = null;
let currentRole = null;

function storageGet(key, fallback) {
    try {
        const v = localStorage.getItem(key);
        return v != null ? JSON.parse(v) : fallback;
    } catch (e) {
        return fallback;
    }
}

function storageSet(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
}

function getRequests() {
    return storageGet('uniflow_requests', []);
}

function setRequests(arr) {
    storageSet('uniflow_requests', arr);
}

function getReplies() {
    return storageGet('uniflow_replies', []);
}

function setReplies(arr) {
    storageSet('uniflow_replies', arr);
}

function getTimetable() {
    return storageGet('uniflow_timetable', []);
}

function setTimetable(arr) {
    storageSet('uniflow_timetable', arr);
}

/* Payments: student_id, amount, type (tuition/fee/other), status (pending/paid/overdue), dueDate, paidDate */
function getPayments() {
    return storageGet('uniflow_payments', []);
}

function setPayments(arr) {
    storageSet('uniflow_payments', arr);
}

function getNextPaymentId() {
    const payments = getPayments();
    const max = payments.reduce(function(m, p) { return Math.max(m, p.id || 0); }, 0);
    return max + 1;
}

/* Generated timetable slots (course assignments); key: uniflow_timetable_slots */
function getGeneratedTimetableSlots() {
    return storageGet('uniflow_timetable_slots', []);
}
function setGeneratedTimetableSlots(arr) {
    storageSet('uniflow_timetable_slots', arr);
}

/* Last run unscheduled courses; key: uniflow_timetable_unscheduled */
function getTimetableUnscheduled() {
    return storageGet('uniflow_timetable_unscheduled', []);
}
function setTimetableUnscheduled(arr) {
    storageSet('uniflow_timetable_unscheduled', arr);
}

/* Time blocks for timetable generation (config) */
var TIMETABLE_TIME_BLOCKS = ['09:00-11:00', '11:00-13:00', '14:00-16:00'];
function getTimeBlocks() {
    var cfg = storageGet('uniflow_timetable_config', null);
    return (cfg && cfg.timeBlocks && cfg.timeBlocks.length) ? cfg.timeBlocks : TIMETABLE_TIME_BLOCKS;
}

/* ---- Timetable generation: validation and algorithm ---- */

function validateAvailabilityExists() {
    var availability = getAvailability();
    return availability && availability.length > 0;
}

function buildSlotCandidates(semester, academicYear) {
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var timeBlocks = getTimeBlocks();
    var rooms = getRooms();
    var candidates = [];
    for (var d = 0; d < days.length; d++) {
        for (var t = 0; t < timeBlocks.length; t++) {
            for (var r = 0; r < rooms.length; r++) {
                candidates.push({
                    dayOfWeek: days[d],
                    timeBlock: timeBlocks[t],
                    roomId: rooms[r].id,
                    roomName: rooms[r].name || rooms[r].id
                });
            }
        }
    }
    return candidates;
}

function timeBlockOverlaps(blockStr, startTime, endTime) {
    var parts = (blockStr || '').split('-');
    var blockStart = (parts[0] || '').trim();
    var blockEnd = (parts[1] || '').trim();
    var bS = blockStart.replace(/:/g, '');
    var bE = blockEnd.replace(/:/g, '');
    var s = (startTime || '').replace(/:/g, '');
    var e = (endTime || '').replace(/:/g, '');
    return bS < e && bE > s;
}

function lecturerAvailableForSlot(lecturerId, dayOfWeek, timeBlock, semester, academicYear) {
    var availability = getAvailability();
    for (var i = 0; i < availability.length; i++) {
        var a = availability[i];
        if ((a.lecturerId || a.lecturer_id) !== lecturerId) continue;
        if ((a.day_of_week || a.day) !== dayOfWeek) continue;
        if ((a.semester || '') !== semester || (a.academic_year || a.academicYear) !== academicYear) continue;
        var start = a.start_time || a.startTime || '';
        var end = a.end_time || a.endTime || '';
        if (timeBlockOverlaps(timeBlock, start, end)) return true;
    }
    return false;
}

function getValidCandidatesForCourse(course, assignedSoFar, semester, academicYear) {
    var lecturerId = course.lecturerId || course.lecturer_id;
    var allCandidates = buildSlotCandidates(semester, academicYear);
    var usedLecturer = {};
    var usedRoom = {};
    for (var i = 0; i < assignedSoFar.length; i++) {
        var s = assignedSoFar[i];
        var keyL = (s.dayOfWeek || s.day_of_week) + '_' + (s.timeBlock || s.time_block);
        var keyR = keyL + '_' + (s.roomId || s.room_id);
        usedLecturer[keyL] = (usedLecturer[keyL] || []).concat(s.lecturerId || s.lecturer_id);
        usedRoom[keyR] = true;
    }
    var valid = [];
    for (var j = 0; j < allCandidates.length; j++) {
        var c = allCandidates[j];
        if (!lecturerAvailableForSlot(lecturerId, c.dayOfWeek, c.timeBlock, semester, academicYear)) continue;
        var keyL = c.dayOfWeek + '_' + c.timeBlock;
        var keyR = keyL + '_' + c.roomId;
        if ((usedLecturer[keyL] || []).indexOf(lecturerId) !== -1) continue;
        if (usedRoom[keyR]) continue;
        valid.push(c);
    }
    return valid;
}

function scoreCandidate(candidate, course, assignedSoFar) {
    var score = 0;
    var day = candidate.dayOfWeek;
    var block = candidate.timeBlock || '';
    var blockStart = (block.split('-')[0] || '').replace(/:/g, '');
    var daysUsed = {};
    for (var i = 0; i < assignedSoFar.length; i++) {
        var d = assignedSoFar[i].dayOfWeek || assignedSoFar[i].day_of_week;
        daysUsed[d] = (daysUsed[d] || 0) + 1;
    }
    if (!daysUsed[day]) score += 100;
    score += (daysUsed[day] || 0) * -10;
    if (blockStart < '1200') score += 5;
    return score;
}

function generateTimetable(semester, academicYear) {
    if (!validateAvailabilityExists()) {
        return { slots: [], unscheduled: [], error: 'Cannot generate timetable. Lecturer availability is required.' };
    }
    var courses = getCourses();
    if (!courses.length) return { slots: [], unscheduled: [], error: null };
    var list = courses.slice().map(function(c, idx) {
        return { courseId: c.code, courseCode: c.code, courseName: c.name, lecturerId: c.lecturerId || c.lecturer_id, roomId: c.roomId || c.room_id, index: idx };
    });
    var assigned = [];
    var unscheduled = [];
    var timeBlocks = getTimeBlocks();
    function countValid(co) {
        return getValidCandidatesForCourse(co, assigned, semester, academicYear).length;
    }
    var maxBacktrack = 2;
    var backtrackStack = [];

    function tryAssign(index) {
        if (index >= list.length) return true;
        var course = list[index];
        var candidates = getValidCandidatesForCourse(course, assigned, semester, academicYear);
        candidates.sort(function(a, b) {
            return scoreCandidate(b, course, assigned) - scoreCandidate(a, course, assigned);
        });
        for (var i = 0; i < candidates.length; i++) {
            var cand = candidates[i];
            var slot = {
                courseId: course.courseId,
                courseCode: course.courseCode,
                lecturerId: course.lecturerId,
                roomId: cand.roomId,
                dayOfWeek: cand.dayOfWeek,
                timeBlock: cand.timeBlock,
                semester: semester,
                academicYear: academicYear,
                createdAt: new Date().toISOString().slice(0, 10)
            };
            assigned.push(slot);
            if (tryAssign(index + 1)) return true;
            assigned.pop();
        }
        if (maxBacktrack > 0 && backtrackStack.length < maxBacktrack) {
            backtrackStack.push({ index: index, course: course });
            for (var b = 0; b < Math.min(maxBacktrack, assigned.length); b++) {
                var last = assigned.pop();
                if (!last) break;
                if (tryAssign(index)) return true;
                assigned.push(last);
            }
            backtrackStack.pop();
        }
        unscheduled.push(course.courseCode);
        return tryAssign(index + 1);
    }

    list.sort(function(a, b) {
        return countValid(a) - countValid(b);
    });
    tryAssign(0);
    return { slots: assigned, unscheduled: unscheduled, error: null };
}

function saveTimetable(slots, unscheduled) {
    setGeneratedTimetableSlots(slots);
    setTimetableUnscheduled(unscheduled || []);
}

function getRoomNameById(roomId) {
    var rooms = getRooms();
    for (var i = 0; i < rooms.length; i++) {
        if (rooms[i].id === roomId) return rooms[i].name || roomId;
    }
    return roomId || '';
}

function renderAdminTimetable() {
    var slots = getGeneratedTimetableSlots();
    var unscheduled = getTimetableUnscheduled();
    var html = '<h3>Generated timetable</h3>';
    if (slots.length) {
        html += '<table><thead><tr><th>Course</th><th>Lecturer</th><th>Room</th><th>Day</th><th>Time</th><th>Semester</th><th>Year</th></tr></thead><tbody>';
        for (var i = 0; i < slots.length; i++) {
            var s = slots[i];
            var roomName = s.roomName || getRoomNameById(s.roomId) || s.roomId || '';
            html += '<tr><td>' + (s.courseCode || s.course_id) + '</td><td>' + (s.lecturerId || '') + '</td><td>' + roomName + '</td><td>' + (s.dayOfWeek || s.day_of_week) + '</td><td>' + (s.timeBlock || s.time_block) + '</td><td>' + (s.semester || '') + '</td><td>' + (s.academicYear || s.academic_year) + '</td></tr>';
        }
        html += '</tbody></table>';
    } else {
        html += '<p>No timetable generated yet.</p>';
    }
    if (unscheduled && unscheduled.length > 0) {
        html += '<div class="timetable-warning" style="margin-top:20px;padding:15px;background:#fff3cd;border:1px solid #ffc107;border-radius:8px;">';
        html += '<strong>Unscheduled courses (no available slot):</strong> ' + unscheduled.join(', ');
        html += '</div>';
    }
    return html;
}

function renderStudentTimetableGrid() {
    var slots = getGeneratedTimetableSlots();
    var myCodes = getStudentCourses()[currentUser.id] || [];
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var timeBlocks = getTimeBlocks();
    var cellMap = {};
    for (var i = 0; i < slots.length; i++) {
        var s = slots[i];
        if (myCodes.indexOf(s.courseCode || s.course_id) === -1) continue;
        var block = s.timeBlock || s.time_block || '';
        var t = block.split('-')[0] || '';
        var d = s.dayOfWeek || s.day_of_week;
        var key = d + '_' + t;
        if (!cellMap[key]) cellMap[key] = [];
        var roomName = s.roomName || getRoomNameById(s.roomId) || s.roomId || '';
        cellMap[key].push({ code: s.courseCode || s.course_id, room: roomName });
    }
    var html = '<div class="timetable-grid">';
    html += '<div class="timetable-header">Time</div>';
    for (var d = 0; d < days.length; d++) html += '<div class="timetable-header">' + days[d] + '</div>';
    for (var t = 0; t < timeBlocks.length; t++) {
        var tb = timeBlocks[t];
        var t0 = (tb.split('-')[0] || '').trim();
        html += '<div class="timetable-time">' + t0 + '</div>';
        for (var d2 = 0; d2 < days.length; d2++) {
            var key = days[d2] + '_' + t0;
            var cells = cellMap[key];
            if (cells && cells.length) {
                html += '<div class="timetable-cell">' + cells.map(function(x) {
                    return '<div class="course">' + x.code + '</div><div class="room">' + x.room + '</div>';
                }).join('') + '</div>';
            } else {
                html += '<div class="timetable-cell"></div>';
            }
        }
    }
    html += '</div>';
    return html;
}

function renderLecturerTimetable(lecturerId) {
    var slots = getGeneratedTimetableSlots();
    var mySlots = [];
    for (var i = 0; i < slots.length; i++) {
        if ((slots[i].lecturerId || slots[i].lecturer_id) === lecturerId) mySlots.push(slots[i]);
    }
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var timeBlocks = getTimeBlocks();
    var cellMap = {};
    for (var j = 0; j < mySlots.length; j++) {
        var s = mySlots[j];
        var block = s.timeBlock || s.time_block || '';
        var t = block.split('-')[0] || '';
        var d = s.dayOfWeek || s.day_of_week;
        var key = d + '_' + t;
        if (!cellMap[key]) cellMap[key] = [];
        cellMap[key].push(s.courseCode || s.course_id);
    }
    var html = '<div class="timetable-grid">';
    html += '<div class="timetable-header">Time</div>';
    for (var d = 0; d < days.length; d++) html += '<div class="timetable-header">' + days[d] + '</div>';
    for (var t = 0; t < timeBlocks.length; t++) {
        var tb = timeBlocks[t];
        var t0 = (tb.split('-')[0] || '').trim();
        html += '<div class="timetable-time">' + t0 + '</div>';
        for (var d2 = 0; d2 < days.length; d2++) {
            var key = days[d2] + '_' + t0;
            var cells = cellMap[key];
            if (cells && cells.length) {
                html += '<div class="timetable-cell"><div class="course">' + cells.join(', ') + '</div></div>';
            } else {
                html += '<div class="timetable-cell"></div>';
            }
        }
    }
    html += '</div>';
    return html;
}

function getAvailability() {
    return storageGet('uniflow_availability', []);
}

function setAvailability(arr) {
    storageSet('uniflow_availability', arr);
}

function getCourses() {
    const stored = storageGet('uniflow_courses', null);
    return stored != null ? stored : DEFAULT_COURSES;
}

function setCourses(arr) {
    storageSet('uniflow_courses', arr);
}

function getRooms() {
    const stored = storageGet('uniflow_rooms', null);
    return stored != null ? stored : DEFAULT_ROOMS;
}

function setRooms(arr) {
    storageSet('uniflow_rooms', arr);
}

function getUsers() {
    const stored = storageGet('uniflow_users', null);
    return stored != null ? stored : USERS.slice();
}

function setUsers(arr) {
    storageSet('uniflow_users', arr);
}

function getStudents() {
    const stored = storageGet('uniflow_students', null);
    return stored != null ? stored : STUDENTS.slice();
}

function setStudents(arr) {
    storageSet('uniflow_students', arr);
}

function getLecturers() {
    const stored = storageGet('uniflow_lecturers', null);
    return stored != null ? stored : LECTURERS.slice();
}

function setLecturers(arr) {
    storageSet('uniflow_lecturers', arr);
}

function getStudentCourses() {
    const stored = storageGet('uniflow_student_courses', null);
    return stored != null ? stored : Object.assign({}, STUDENT_COURSES);
}

function setStudentCourses(obj) {
    storageSet('uniflow_student_courses', obj);
}

function getResults() {
    const stored = storageGet('uniflow_results', null);
    return stored != null ? stored : Object.assign({}, RESULTS);
}

function setResults(obj) {
    storageSet('uniflow_results', obj);
}

function getNextRequestId() {
    const reqs = getRequests();
    const max = reqs.reduce((m, r) => Math.max(m, r.id || 0), 0);
    return max + 1;
}

function getNextReplyId() {
    const reps = getReplies();
    const max = reps.reduce((m, r) => Math.max(m, r.id || 0), 0);
    return max + 1;
}

function initFromStorage() {
    const session = storageGet('uniflow_session', null);
    if (session && session.userId && session.role) {
        const u = getUsers().find(x => x.id === session.userId && x.role === session.role);
        if (u) {
            currentUser = u;
            currentRole = session.role;
        }
    }
}

function saveSession() {
    if (currentUser) {
        storageSet('uniflow_session', { userId: currentUser.id, role: currentRole });
    } else {
        localStorage.removeItem('uniflow_session');
    }
}

function runOnLoginPage(fn) {
    if (document.getElementById('loginForm')) fn();
}

function runOnLoginPageInit() {
    runOnLoginPage(function() {
        initFromStorage();
        const dashboard = document.getElementById('dashboard');
        const loginPage = document.getElementById('loginPage');
        const headerUserInfo = document.getElementById('headerUserInfo');
        const loginForm = document.getElementById('loginForm');
        const currentUserEl = document.getElementById('currentUser');
        const userRoleDisplay = document.getElementById('userRoleDisplay');
        const sidebar = document.getElementById('sidebar');

        if (currentUser) {
            loginPage.style.display = 'none';
            dashboard.classList.add('active');
            headerUserInfo.style.display = 'flex';
            currentUserEl.textContent = 'Welcome, ' + currentUser.name;
            userRoleDisplay.textContent = 'Role: ' + (currentRole.charAt(0).toUpperCase() + currentRole.slice(1));
            loadSidebar(currentRole);
            loadDashboardContent(currentRole);
        } else {
            dashboard.classList.remove('active');
            loginPage.style.display = 'flex';
            headerUserInfo.style.display = 'none';
        }

        loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
            const userId = document.getElementById('userId').value.trim();
    const password = document.getElementById('password').value;
    const role = document.getElementById('userRole').value;

            const userById = getUsers().find(u => u.id === userId);
            if (!userById) {
                alert('User ID not found.');
                return;
            }
            if (userById.role !== role) {
                const correctRole = userById.role.charAt(0).toUpperCase() + userById.role.slice(1);
                alert('Incorrect role selected. Please choose ' + correctRole + ' for this ID.');
                return;
            }
            if (password !== DEMO_PASSWORD) {
                alert('Invalid password. Demo password is 123.');
                return;
            }

            currentUser = userById;
        currentRole = role;
            saveSession();
            loginPage.style.display = 'none';
            dashboard.classList.add('active');
            headerUserInfo.style.display = 'flex';
            currentUserEl.textContent = 'Welcome, ' + currentUser.name;
            userRoleDisplay.textContent = 'Role: ' + (role.charAt(0).toUpperCase() + role.slice(1));
            loadSidebar(currentRole);
            loadDashboardContent(currentRole);
        });

        document.querySelector('.logout-btn').addEventListener('click', function() {
    currentUser = null;
    currentRole = null;
            saveSession();
            dashboard.classList.remove('active');
            loginPage.style.display = 'flex';
            headerUserInfo.style.display = 'none';
            loginForm.reset();
        });

        var logoLink = document.getElementById('logoLink');
        if (logoLink) logoLink.addEventListener('click', function(e) {
            if (currentUser) {
                e.preventDefault();
                document.getElementById('loginPage').style.display = 'none';
                document.getElementById('dashboard').classList.add('active');
                loadSidebar(currentRole);
                loadDashboardContent(currentRole);
            }
        });
    });
}

function loadSidebar(role) {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    let items = [];
    if (role === 'admin') {
        items = [
            { name: 'Dashboard', action: 'dashboard' },
            { name: 'Request Management', action: 'requests' },
            { name: 'Search Student Requests', action: 'searchRequests' },
            { name: 'Course Management', action: 'courses' },
            { name: 'Timetable Generation', action: 'timetable' },
            { name: 'Room Management', action: 'rooms' },
            { name: 'User Management', action: 'userManagement' },
            { name: 'Enter Marks', action: 'enterMarks' },
            { name: 'Payment', action: 'payment' },
            { name: 'Reports', action: 'reports' },
            { name: 'Profile', action: 'profile' }
        ];
    } else if (role === 'lecturer') {
        items = [
            { name: 'Dashboard', action: 'dashboard' },
            { name: 'My Timetable', action: 'myTimetable' },
            { name: 'Availability', action: 'availability' },
            { name: 'Enter Marks', action: 'enterMarks' },
            { name: 'Profile', action: 'profile' }
        ];
    } else {
        items = [
            { name: 'Dashboard', action: 'dashboard' },
            { name: 'My Timetable', action: 'myTimetable' },
            { name: 'My Courses', action: 'myCourses' },
            { name: 'Results', action: 'myResults' },
            { name: 'Submit Request', action: 'submitRequest' },
            { name: 'Request Status', action: 'requestStatus' },
            { name: 'Request History', action: 'requestHistory' },
            { name: 'Payment', action: 'payment' },
            { name: 'Profile', action: 'profile' }
        ];
    }
    sidebar.innerHTML = '<ul class="sidebar-menu">' + items.map(function(item) {
        return '<li data-action="' + item.action + '">' + item.name + '</li>';
    }).join('') + '</ul>';

    sidebar.querySelectorAll('li').forEach(function(li) {
        li.addEventListener('click', function() {
            sidebar.querySelectorAll('li').forEach(function(x) { x.classList.remove('active'); });
            li.classList.add('active');
            loadContent(li.getAttribute('data-action'));
        });
    });
}

function loadContent(action) {
    const content = document.getElementById('content');
    if (!content) return;
    switch (action) {
        case 'dashboard':
            content.innerHTML = getDashboardContent();
            break;
        case 'profile':
            content.innerHTML = getProfileContent();
            break;
        case 'requests':
            content.innerHTML = getRequestManagementContent();
            break;
        case 'searchRequests':
            content.innerHTML = getSearchRequestsContent();
            break;
        case 'courses':
            content.innerHTML = getCourseManagementContent();
            break;
        case 'timetable':
            content.innerHTML = getTimetableContent();
            break;
        case 'rooms':
            content.innerHTML = getRoomManagementContent();
            break;
        case 'userManagement':
            content.innerHTML = getUserManagementContent();
            break;
        case 'enterMarks':
            content.innerHTML = getEnterMarksContent();
            break;
        case 'payment':
            content.innerHTML = getPaymentContent();
            break;
        case 'reports':
            content.innerHTML = getReportsContent();
            break;
        case 'myTimetable':
            content.innerHTML = getMyTimetableContent();
            break;
        case 'myCourses':
            content.innerHTML = getMyCoursesContent();
            break;
        case 'myResults':
            content.innerHTML = getMyResultsContent();
            break;
        case 'submitRequest':
            openModal('requestModal');
            break;
        case 'requestStatus':
            content.innerHTML = getRequestStatusContent();
            break;
        case 'requestHistory':
            content.innerHTML = getRequestHistoryContent();
            break;
        case 'availability':
            content.innerHTML = getAvailabilityContent();
            break;
        default:
            content.innerHTML = '<div class="card"><h3>Page</h3></div>';
    }
}

function loadDashboardContent(role) {
    loadContent('dashboard');
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        const first = sidebar.querySelector('li[data-action="dashboard"]');
        if (first) {
            sidebar.querySelectorAll('li').forEach(function(x) { x.classList.remove('active'); });
            first.classList.add('active');
        }
    }
}

function getDashboardContent() {
    if (currentRole === 'admin') {
        const reqs = getRequests();
        const urgent = reqs.filter(function(r) { return getEffectivePriority(r) === 'urgent'; }).length;
        const med = reqs.filter(function(r) { return getEffectivePriority(r) === 'medium'; }).length;
        const non = reqs.filter(function(r) { return getEffectivePriority(r) === 'non_urgent'; }).length;
        const payments = getPayments();
        const pendingPayments = payments.filter(function(p) { return p.status === 'pending' || p.status === 'overdue'; }).length;
        const paidCount = payments.filter(function(p) { return p.status === 'paid'; }).length;
        return '<div class="cards-container">' +
            '<div class="card"><h3>Total Requests</h3><div class="number">' + reqs.length + '</div></div>' +
            '<div class="card"><h3>Urgent</h3><div class="number" style="color: var(--danger)">' + urgent + '</div></div>' +
            '<div class="card"><h3>Medium</h3><div class="number" style="color: var(--warning)">' + med + '</div></div>' +
            '<div class="card"><h3>Non-Urgent</h3><div class="number" style="color: var(--success)">' + non + '</div></div>' +
            '<div class="card"><h3>Payments Pending</h3><div class="number" style="color: var(--warning)">' + pendingPayments + '</div></div>' +
            '<div class="card"><h3>Payments Paid</h3><div class="number" style="color: var(--success)">' + paidCount + '</div></div>' +
            '</div>';
    }
    if (currentRole === 'student') {
        var reqs = getRequests().filter(function(r) { return r.studentId === currentUser.id; });
        var myCodes = getStudentCourses()[currentUser.id] || [];
        var gridHtml;
        if (getGeneratedTimetableSlots().length > 0) {
            gridHtml = renderStudentTimetableGrid();
        } else {
            var courses = getCourses();
            var myCourses = courses.filter(function(c) { return myCodes.indexOf(c.code) !== -1; });
            gridHtml = buildTimetableGrid(myCourses);
        }
        return '<div class="cards-container">' +
            '<div class="card"><h3>Enrolled Courses</h3><div class="number">' + myCodes.length + '</div></div>' +
            '<div class="card"><h3>Pending Requests</h3><div class="number">' + reqs.filter(r => r.status === 'pending' || r.status === 'in_review').length + '</div></div>' +
            '<div class="card"><h3>Program</h3><div class="number" style="font-size:18px">' + (getStudents().find(s => s.id === currentUser.id)?.program || '-') + '</div></div>' +
            '</div>' +
            '<div class="table-container"><h2>My Timetable</h2>' + gridHtml + '</div>';
    }
    if (currentRole === 'lecturer') {
        const avail = getAvailability().filter(a => a.lecturerId === currentUser.id);
        return '<div class="cards-container">' +
            '<div class="card"><h3>Availability Slots</h3><div class="number">' + avail.length + '</div></div>' +
            '<div class="card"><h3>Department</h3><div class="number" style="font-size:18px">' + (getLecturers().find(l => l.id === currentUser.id)?.department || '-') + '</div></div>' +
            '</div>';
    }
    return '<div class="card"><h3>Dashboard</h3></div>';
}

function buildTimetableGrid(courses) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const times = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
    const cellMap = {};
    courses.forEach(function(c) {
        const s = (c.schedule || '').trim().split(/\s+/);
        const day = s[0];
        const timeStr = s[1] || '';
        if (day && timeStr) {
            const t = timeStr.split('-')[0].trim();
            const key = day + '_' + t;
            if (!cellMap[key]) cellMap[key] = [];
            cellMap[key].push({ code: c.code, room: c.roomName || c.room });
        }
    });
    let html = '<div class="timetable-grid">';
    html += '<div class="timetable-header">Time</div>';
    days.forEach(function(d) { html += '<div class="timetable-header">' + d + '</div>'; });
    times.forEach(function(t) {
        html += '<div class="timetable-time">' + t + '</div>';
        days.forEach(function(d) {
            const key = d + '_' + t;
            const cells = cellMap[key];
            if (cells && cells.length) {
                html += '<div class="timetable-cell">' + cells.map(function(x) {
                    return '<div class="course">' + x.code + '</div><div class="room">' + x.room + '</div>';
                }).join('') + '</div>';
            } else {
                html += '<div class="timetable-cell"></div>';
            }
        });
    });
    html += '</div>';
    return html;
}

function getProfileContent() {
    if (currentRole === 'student') {
        const s = getStudents().find(x => x.id === currentUser.id);
        if (!s) return '<div class="card"><h3>Profile</h3><p>Not found.</p></div>';
        const reqs = getRequests().filter(r => r.studentId === currentUser.id);
        const byStatus = {};
        reqs.forEach(function(r) {
            byStatus[r.status] = (byStatus[r.status] || 0) + 1;
        });
        const latest = reqs.slice(-5).reverse();
        let reqSummary = Object.keys(byStatus).map(function(st) { return st + ': ' + byStatus[st]; }).join(', ') || 'None';
        let latestList = latest.length ? latest.map(function(r) {
            return '<div class="reply-item">#' + r.id + ' ' + (REQUEST_TYPE_LABELS[r.type] || r.type) + ' - ' + r.status + '</div>';
        }).join('') : '<p>No requests yet.</p>';
        return '<div class="card">' +
            '<h2>Student Profile</h2>' +
            '<div class="profile-section"><h3>Name</h3><p>' + s.name + '</p></div>' +
            '<div class="profile-section"><h3>Student ID</h3><p>' + s.id + '</p></div>' +
            '<div class="profile-section"><h3>Date of Birth</h3><p>' + s.dob + '</p></div>' +
            '<div class="profile-section"><h3>Enrollment Date</h3><p>' + s.enrollmentDate + '</p></div>' +
            '<div class="profile-section"><h3>Program</h3><p>' + s.program + '</p></div>' +
            '<div class="profile-section"><h3>Student Number</h3><p>' + s.studentNumber + '</p></div>' +
            '<div class="profile-section"><h3>Request History Summary</h3><p>' + reqSummary + '</p><div class="reply-list">' + latestList + '</div></div>' +
            '</div>';
    }
    if (currentRole === 'lecturer') {
        const l = getLecturers().find(x => x.id === currentUser.id);
        if (!l) return '<div class="card"><h3>Profile</h3></div>';
        const avail = getAvailability().filter(a => a.lecturerId === currentUser.id);
        const slotsHtml = avail.length ? avail.map(function(a) {
            return '<span class="availability-slot">' + a.day_of_week + ' ' + a.start_time + '-' + a.end_time + ' (' + a.semester + ' ' + a.academic_year + ')</span>';
        }).join('') : '<p>No slots added.</p>';
        return '<div class="card">' +
            '<h2>Lecturer Profile</h2>' +
            '<div class="profile-section"><h3>Name</h3><p>' + l.name + '</p></div>' +
            '<div class="profile-section"><h3>Lecturer ID</h3><p>' + l.id + '</p></div>' +
            '<div class="profile-section"><h3>Department</h3><p>' + l.department + '</p></div>' +
            '<div class="profile-section"><h3>Staff Number</h3><p>' + l.staffNumber + '</p></div>' +
            '<div class="profile-section"><h3>Availability Slots</h3><div>' + slotsHtml + '</div></div>' +
            '</div>';
    }
    return '<div class="card"><h2>Admin Profile</h2><p>' + (currentUser ? currentUser.name : '') + '</p></div>';
}

function getRequestManagementContent() {
    const reqs = getRequests().slice().sort(function(a, b) {
        const pa = getEffectivePriority(a);
        const pb = getEffectivePriority(b);
        if (PRIORITY_ORDER[pa] !== PRIORITY_ORDER[pb]) return PRIORITY_ORDER[pa] - PRIORITY_ORDER[pb];
        return (b.date || '').localeCompare(a.date || '');
    });
    const rows = reqs.map(function(r) {
        const pri = getEffectivePriority(r);
        const base = REQUEST_PRIORITY[r.type] || 'non_urgent';
        const escalated = (pri === 'urgent' && base !== 'urgent');
        const priLabel = pri + (escalated ? ' (escalated)' : '');
        return '<tr><td>#' + r.id + '</td><td>' + (r.studentId || '') + '</td><td>' + (r.studentName || '') + '</td><td>' + (REQUEST_TYPE_LABELS[r.type] || r.type) + '</td><td><span class="status-badge status-' + (pri === 'urgent' ? 'urgent' : pri === 'medium' ? 'medium' : 'nonurgent') + '">' + priLabel + '</span></td><td>' + (r.date || '') + '</td><td><span class="status-badge status-' + (r.status || 'pending') + '">' + (r.status || 'pending') + '</span></td><td><button class="btn btn-primary" data-req-id="' + r.id + '" data-action="reply">Reply</button> <button class="btn btn-warning" data-req-id="' + r.id + '" data-action="view">View</button></td></tr>';
    }).join('');
    return '<div class="table-container">' +
        '<h2>Request Management</h2>' +
        '<table><thead><tr><th>Request ID</th><th>Student ID</th><th>Student Name</th><th>Type</th><th>Priority</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        (rows ? '' : '<p>No requests.</p>');
}

function getSearchRequestsContent() {
    return '<div class="table-container">' +
        '<h2>Search Student Requests</h2>' +
        '<div class="form-group"><label>Student ID</label><input type="text" id="searchStudentId" placeholder="e.g. STU001"></div>' +
        '<button class="btn btn-primary" id="doSearchRequests">Search</button>' +
        '<div id="searchRequestsResult" style="margin-top:20px;"></div></div>';
}

function getCourseManagementContent() {
    const courses = getCourses();
    const rows = courses.map(function(c) {
        return '<tr><td>' + c.code + '</td><td>' + c.name + '</td><td>' + c.credits + '</td><td>' + (c.lecturerName || c.lecturer) + '</td><td>' + (c.roomName || c.room) + '</td><td>' + (c.schedule || '') + '</td><td><button class="btn btn-warning" onclick="deleteCourse(\'' + c.code + '\')">Delete</button></td></tr>';
    }).join('');
    return '<div class="table-container">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">' +
        '<h2>Course Management</h2>' +
        '<button class="btn btn-success" onclick="openModal(\'addCourseModal\'); fillCourseDropdowns();">+ Add Course</button></div>' +
        '<table><thead><tr><th>Course Code</th><th>Course Name</th><th>Credits</th><th>Lecturer</th><th>Room</th><th>Schedule</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

function fillCourseDropdowns() {
    const lecSelect = document.getElementById('courseLecturer');
    const roomSelect = document.getElementById('courseRoom');
    if (lecSelect) {
        lecSelect.innerHTML = '<option value="">Select Lecturer</option>' +
            getLecturers().map(function(l) { return '<option value="' + l.id + '">' + l.id + ' – ' + l.name + '</option>'; }).join('');
    }
    if (roomSelect) {
        roomSelect.innerHTML = '<option value="">Select Room</option>' +
            getRooms().map(function(r) { return '<option value="' + r.id + '">' + r.name + '</option>'; }).join('');
    }
}

function getTimetableContent() {
    var hasAvailability = validateAvailabilityExists();
    var body = '<div class="table-container"><h2>Timetable Generation</h2>';
    if (!hasAvailability) {
        body += '<p style="color: var(--danger);">Cannot generate timetable. Lecturer availability is required.</p>';
    } else {
        body += '<p>Lecturer availability is set. You can generate a timetable.</p>';
    }
    body += '<p style="margin: 15px 0;"><button type="button" class="btn btn-success" id="openTimetableModalBtn">Generate Timetable</button></p>';
    body += renderAdminTimetable();
    body += '</div>';
    return body;
}

function getRoomManagementContent() {
    const rooms = getRooms();
    const rows = rooms.map(function(r) {
        return '<tr><td>' + r.id + '</td><td>' + r.name + '</td><td>' + (r.building || '') + '</td><td>' + (r.capacity || '') + '</td></tr>';
    }).join('');
    return '<div class="table-container"><h2>Room Management</h2><table><thead><tr><th>ID</th><th>Room</th><th>Building</th><th>Capacity</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

var GRADE_OPTIONS = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F'];

function getEnterMarksContent() {
    var courses = getCourses();
    var students = getStudents();
    var studentCoursesMap = getStudentCourses();
    var isLecturer = currentRole === 'lecturer';
    var myCourses = isLecturer ? courses.filter(function(c) { return (c.lecturerId || c.lecturer_id) === currentUser.id; }) : courses;
    var courseOptions = '<option value="">Select course</option>' + myCourses.map(function(c) {
        return '<option value="' + c.code + '" data-name="' + (c.name || '').replace(/"/g, '&quot;') + '">' + c.code + ' – ' + (c.name || '') + '</option>';
    }).join('');
    var studentOptions = '<option value="">Select student</option>' + students.map(function(s) {
        return '<option value="' + s.id + '">' + s.id + ' – ' + s.name + '</option>';
    }).join('');
    var gradeOptions = '<option value="">Select grade</option>' + GRADE_OPTIONS.map(function(g) {
        return '<option value="' + g + '">' + g + '</option>';
    }).join('');
    var hint = isLecturer ? 'You can enter marks only for your courses. Select a course, then a student enrolled in that course.' : 'Select a student and course, then enter percentage and grade.';
    var formHtml = '<div class="table-container">' +
        '<h2>Enter Marks</h2>' +
        '<p style="margin-bottom:20px;">' + hint + '</p>' +
        '<div class="form-row" style="display:flex; flex-wrap:wrap; gap:16px; align-items:flex-end; margin-bottom:24px;">' +
        '<div class="form-group" style="flex:1; min-width:180px;"><label>Course</label><select id="markCourse">' + courseOptions + '</select></div>' +
        '<div class="form-group" style="flex:1; min-width:180px;"><label>Student</label><select id="markStudent">' + studentOptions + '</select></div>' +
        '<div class="form-group" style="width:100px;"><label>Percentage</label><input type="number" id="markPercentage" min="0" max="100" placeholder="e.g. 85"></div>' +
        '<div class="form-group" style="width:100px;"><label>Grade</label><select id="markGrade">' + gradeOptions + '</select></div>' +
        '<div class="form-group"><button type="button" class="btn btn-primary" id="saveMarkBtn">Save Mark</button></div>' +
        '</div>';
    var results = getResults();
    if (!results || typeof results !== 'object') results = {};
    var allRows = [];
    var studentIds = Object.keys(results);
    for (var i = 0; i < studentIds.length; i++) {
        var sid = studentIds[i];
        var list = results[sid] || [];
        for (var j = 0; j < list.length; j++) {
            var r = list[j];
            if (isLecturer && myCourses.every(function(c) { return c.code !== r.courseCode; })) continue;
            var student = students.find(function(s) { return s.id === sid; });
            var studentName = student ? student.name : sid;
            allRows.push({ studentId: sid, studentName: studentName, courseCode: r.courseCode, courseName: r.courseName || r.course_code, percentage: r.percentage, grade: r.grade });
        }
    }
    var tableRows = allRows.map(function(row) {
        return '<tr><td>' + row.studentId + '</td><td>' + row.studentName + '</td><td>' + row.courseCode + '</td><td>' + (row.courseName || '') + '</td><td>' + (row.percentage != null ? row.percentage + '%' : '-') + '</td><td>' + (row.grade || '-') + '</td><td><button type="button" class="btn btn-warning btn-sm" data-student-id="' + row.studentId + '" data-course-code="' + row.courseCode + '" data-action="editMark">Edit</button></td></tr>';
    }).join('');
    formHtml += '<h3 style="color: var(--primary-blue); margin-top:24px; margin-bottom:12px;">Saved marks</h3>' +
        '<table><thead><tr><th>Student ID</th><th>Student Name</th><th>Course</th><th>Course Name</th><th>Percentage</th><th>Grade</th><th>Actions</th></tr></thead><tbody>' + tableRows + '</tbody></table></div>';
    return formHtml;
}

function getUserManagementContent() {
    var students = getStudents();
    var lecturers = getLecturers();
    var studentRows = students.map(function(s) {
        return '<tr><td>' + s.id + '</td><td>' + s.name + '</td><td>' + (s.studentNumber || '-') + '</td><td>' + (s.program || '-') + '</td><td>' + (s.enrollmentDate || '-') + '</td></tr>';
    }).join('');
    var lecturerRows = lecturers.map(function(l) {
        return '<tr><td>' + l.id + '</td><td>' + l.name + '</td><td>' + (l.department || '-') + '</td><td>' + (l.staffNumber || '-') + '</td></tr>';
    }).join('');
    return '<div class="table-container">' +
        '<h2>User Management</h2>' +
        '<p style="margin-bottom:20px;">Add new students or lecturers. Use the same data as in their profiles.</p>' +
        '<div class="cards-container" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); margin-bottom:24px;">' +
        '<div class="card" style="cursor:pointer;" id="openAddStudentBtn"><h3>+ Add Student</h3><p style="font-size:14px;color:#666;">Student ID, name, DOB, enrollment, program, student number</p></div>' +
        '<div class="card" style="cursor:pointer;" id="openAddLecturerBtn"><h3>+ Add Lecturer</h3><p style="font-size:14px;color:#666;">Lecturer ID, name, department, staff number</p></div>' +
        '</div>' +
        '<h3 style="color: var(--primary-blue); margin-top:24px; margin-bottom:12px;">Students</h3>' +
        '<table><thead><tr><th>Student ID</th><th>Name</th><th>Student Number</th><th>Program</th><th>Enrollment Date</th></tr></thead><tbody>' + studentRows + '</tbody></table>' +
        '<h3 style="color: var(--primary-blue); margin-top:24px; margin-bottom:12px;">Lecturers</h3>' +
        '<table><thead><tr><th>Lecturer ID</th><th>Name</th><th>Department</th><th>Staff Number</th></tr></thead><tbody>' + lecturerRows + '</tbody></table>' +
        '</div>';
}

var PAYMENT_TYPE_LABELS = { tuition: 'Tuition', fee: 'Fee', other: 'Other' };
var PAYMENT_STATUS_LABELS = { pending: 'Pending', paid: 'Paid', overdue: 'Overdue' };

function getPaymentContent() {
    if (currentRole === 'admin') {
        var payments = getPayments();
        var rows = payments.map(function(p) {
            var student = getStudents().find(function(s) { return s.id === p.studentId; });
            var studentName = student ? student.name : p.studentId;
            var actionBtn = (p.status === 'paid') ? '-' : '<button class="btn btn-primary btn-sm" data-payment-id="' + p.id + '" data-action="markPaid">Mark Paid</button>';
            return '<tr><td>#' + p.id + '</td><td>' + (p.studentId || '') + '</td><td>' + studentName + '</td><td>' + (PAYMENT_TYPE_LABELS[p.type] || p.type || '') + '</td><td>' + (p.amount != null ? p.amount : '') + '</td><td><span class="status-badge status-' + (p.status || 'pending') + '">' + (PAYMENT_STATUS_LABELS[p.status] || p.status || 'pending') + '</span></td><td>' + (p.dueDate || '') + '</td><td>' + (p.paidDate || '-') + '</td><td>' + actionBtn + '</td></tr>';
        }).join('');
        var table = '<div class="table-container">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">' +
            '<h2>Payment Management</h2>' +
            '<button class="btn btn-success" id="addPaymentBtn">+ Add Payment</button></div>' +
            '<table><thead><tr><th>ID</th><th>Student ID</th><th>Student Name</th><th>Type</th><th>Amount</th><th>Status</th><th>Due Date</th><th>Paid Date</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
        return table;
    }
    /* Student view: my payments */
    var myPayments = getPayments().filter(function(p) { return p.studentId === currentUser.id; });
    var rows = myPayments.map(function(p) {
        return '<tr><td>#' + p.id + '</td><td>' + (PAYMENT_TYPE_LABELS[p.type] || p.type) + '</td><td>' + (p.amount != null ? p.amount : '') + '</td><td><span class="status-badge status-' + (p.status || 'pending') + '">' + (PAYMENT_STATUS_LABELS[p.status] || p.status) + '</span></td><td>' + (p.dueDate || '') + '</td><td>' + (p.paidDate || '-') + '</td></tr>';
    }).join('');
    var table = '<div class="table-container"><h2>My Payments</h2><table><thead><tr><th>ID</th><th>Type</th><th>Amount</th><th>Status</th><th>Due Date</th><th>Paid Date</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    return table;
}

function getReportsContent() {
    var studentOptions = '<option value="">All students</option>' + getStudents().map(function(s) {
        return '<option value="' + s.id + '">' + s.id + ' – ' + s.name + '</option>';
    }).join('');
    return '<div class="table-container">' +
        '<h2>Reports</h2>' +
        '<div class="report-section" style="margin-bottom:24px;">' +
        '<h3 style="color: var(--primary-blue); margin-bottom:12px;">Student Profile Report</h3>' +
        '<p style="margin-bottom:16px;">Generate a report including student info, requests history, status, payment status, and profile details.</p>' +
        '<div class="form-group" style="max-width:320px;">' +
        '<label>Student</label>' +
        '<select id="reportStudentId">' + studentOptions + '</select>' +
        '</div>' +
        '<button class="btn btn-primary" id="generateStudentReportBtn">Generate Student Profile Report</button>' +
        '</div>' +
        '<div id="studentReportOutput" class="report-output" style="margin-top:20px; padding:20px; background:#f9f9f9; border-radius:8px; white-space:pre-wrap; font-family: monospace; font-size:13px; max-height:70vh; overflow:auto;"></div>' +
        '</div>';
}

function buildStudentProfileReport(studentId) {
    var students = studentId ? getStudents().filter(function(s) { return s.id === studentId; }) : getStudents().slice();
    var lines = [];
    var reqs = getRequests();
    var replies = getReplies();
    var payments = getPayments();

    students.forEach(function(s) {
        lines.push('========== STUDENT PROFILE REPORT ==========');
        lines.push('Generated: ' + new Date().toLocaleString());
        lines.push('');
        lines.push('--- Profile Info ---');
        lines.push('Student ID: ' + s.id);
        lines.push('Name: ' + s.name);
        lines.push('Date of Birth: ' + (s.dob || s.date_of_birth || '-'));
        lines.push('Enrollment Date: ' + (s.enrollmentDate || s.enrollment_date || '-'));
        lines.push('Program: ' + (s.program || '-'));
        lines.push('Student Number: ' + (s.studentNumber || s.student_number || '-'));
        lines.push('');

        var studentReqs = reqs.filter(function(r) { return r.studentId === s.id; });
        lines.push('--- Requests History ---');
        if (studentReqs.length === 0) {
            lines.push('No requests.');
        } else {
            studentReqs.forEach(function(r) {
                lines.push('  #' + r.id + ' | ' + (REQUEST_TYPE_LABELS[r.type] || r.type) + ' | ' + (r.status || 'pending') + ' | ' + (r.date || ''));
                lines.push('    Description: ' + (r.description || ''));
                var reqReplies = replies.filter(function(rep) { return rep.requestId === r.id; });
                reqReplies.forEach(function(rep) {
                    lines.push('    Reply: ' + rep.text + ' (' + (rep.replyDate || '') + ' – ' + (rep.adminName || rep.adminId || '') + ')');
                });
                lines.push('');
            });
        }

        var studentPayments = payments.filter(function(p) { return p.studentId === s.id; });
        var paidCount = studentPayments.filter(function(p) { return p.status === 'paid'; }).length;
        var pendingCount = studentPayments.filter(function(p) { return p.status === 'pending' || p.status === 'overdue'; }).length;
        lines.push('--- Payment Status ---');
        lines.push('Summary: ' + paidCount + ' paid, ' + pendingCount + ' pending/overdue.');
        if (studentPayments.length > 0) {
            studentPayments.forEach(function(p) {
                lines.push('  #' + p.id + ' | ' + (PAYMENT_TYPE_LABELS[p.type] || p.type) + ' | ' + (p.amount != null ? p.amount : '') + ' | ' + (PAYMENT_STATUS_LABELS[p.status] || p.status) + ' | Due: ' + (p.dueDate || '') + ' | Paid: ' + (p.paidDate || '-'));
            });
        } else {
            lines.push('No payment records.');
        }
        lines.push('');
        lines.push('============================================');
        lines.push('');
    });
    return lines.join('\n');
}

function getMyTimetableContent() {
    if (currentRole === 'lecturer') {
        var slots = getGeneratedTimetableSlots();
        if (slots.length > 0) {
            var grid = renderLecturerTimetable(currentUser.id);
            return '<div class="table-container"><h2>My Timetable</h2>' + grid + '</div>';
        }
        return '<div class="table-container"><h2>My Timetable</h2><p>No timetable generated yet. Admin must run Timetable Generation first.</p></div>';
    }
    var slots = getGeneratedTimetableSlots();
    var myCodes = getStudentCourses()[currentUser.id] || [];
    if (slots.length > 0) {
        var grid = renderStudentTimetableGrid();
        return '<div class="table-container"><h2>My Timetable</h2>' + grid + '</div>';
    }
    var courses = getCourses().filter(function(c) { return myCodes.indexOf(c.code) !== -1; });
    var grid = buildTimetableGrid(courses);
    return '<div class="table-container"><h2>My Timetable</h2>' + grid + '</div>';
}

function getMyCoursesContent() {
    const myCodes = getStudentCourses()[currentUser.id] || [];
    const courses = getCourses().filter(c => myCodes.indexOf(c.code) !== -1);
    const rows = courses.map(function(c) {
        return '<tr><td>' + c.code + '</td><td>' + c.name + '</td><td>' + c.credits + '</td><td>' + (c.lecturerName || '') + '</td><td>' + (c.schedule || '') + '</td><td>' + (c.roomName || c.room) + '</td></tr>';
    }).join('');
    return '<div class="table-container"><h2>My Courses</h2><table><thead><tr><th>Course Code</th><th>Course Name</th><th>Credits</th><th>Lecturer</th><th>Schedule</th><th>Room</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

function getMyResultsContent() {
    const data = getResults()[currentUser.id] || [];
    const rows = data.map(function(r) {
        return '<tr><td>' + r.courseCode + '</td><td>' + r.courseName + '</td><td>' + r.percentage + '%</td><td>' + r.grade + '</td></tr>';
    }).join('');
    return '<div class="table-container"><h2>My Results</h2><table><thead><tr><th>Course</th><th>Course Name</th><th>Percentage</th><th>Grade</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

/* Student Request Status: NO priority column or labels (priority is admin-only). Shows reply text + reply date. */
function getRequestStatusContent() {
    const reqs = getRequests().filter(function(r) { return r.studentId === currentUser.id; });
    const rows = reqs.map(function(r) {
        const replies = getReplies().filter(function(rep) { return rep.requestId === r.id; });
        var replySection = '';
        if (replies.length) {
            replySection = '<div class="reply-list">' + replies.map(function(rep) {
                return '<div class="reply-item">' + rep.text + '<div class="reply-meta">' + rep.replyDate + ' – ' + (rep.adminName || rep.adminId || 'Admin') + '</div></div>';
            }).join('') + '</div>';
        }
        return '<tr><td>#' + r.id + '</td><td>' + (REQUEST_TYPE_LABELS[r.type] || r.type) + '</td><td>' + (r.description || '') + '</td><td><span class="status-badge status-' + (r.status || 'pending') + '">' + (r.status || 'pending') + '</span></td><td>' + (r.date || '') + '</td><td>' + replySection + '</td></tr>';
    }).join('');
    return '<div class="table-container"><h2>Request Status</h2><table><thead><tr><th>Request ID</th><th>Type</th><th>Description</th><th>Status</th><th>Date</th><th>Replies</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

/* Student Request History: NO priority column. Shows updated status and reply text + reply date. */
function getRequestHistoryContent() {
    const reqs = getRequests().filter(function(r) { return r.studentId === currentUser.id; }).sort(function(a, b) { return (b.id - a.id); });
    const rows = reqs.map(function(r) {
        const replies = getReplies().filter(function(rep) { return rep.requestId === r.id; });
        var replySection = replies.length ? '<div class="reply-list">' + replies.map(function(rep) {
            return '<div class="reply-item">' + rep.text + '<div class="reply-meta">' + rep.replyDate + ' – ' + (rep.adminName || rep.adminId || 'Admin') + '</div></div>';
        }).join('') + '</div>' : '';
        return '<tr><td>#' + r.id + '</td><td>' + (REQUEST_TYPE_LABELS[r.type] || r.type) + '</td><td>' + (r.description || '') + '</td><td><span class="status-badge status-' + (r.status || 'pending') + '">' + (r.status || 'pending') + '</span></td><td>' + (r.date || '') + '</td><td>' + replySection + '</td></tr>';
    }).join('');
    return '<div class="table-container"><h2>Request History</h2><table><thead><tr><th>Request ID</th><th>Type</th><th>Description</th><th>Status</th><th>Date</th><th>Replies</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

function getAvailabilityContent() {
    const avail = getAvailability().filter(a => a.lecturerId === currentUser.id);
    const rows = avail.map(function(a) {
        return '<tr><td>' + (a.day_of_week || a.day) + '</td><td>' + (a.start_time || a.startTime) + '</td><td>' + (a.end_time || a.endTime) + '</td><td>' + (a.semester || '') + '</td><td>' + (a.academic_year || a.academicYear) + '</td></tr>';
    }).join('');
    return '<div class="table-container">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">' +
        '<h2>My Availability</h2>' +
        '<button class="btn btn-success" onclick="openModal(\'availabilityModal\')">+ Add Slot</button></div>' +
        '<table><thead><tr><th>Day</th><th>Start</th><th>End</th><th>Semester</th><th>Academic Year</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

function openModal(id) {
    var el = document.getElementById(id);
    if (el) el.classList.add('active');
}

function closeModal(id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('active');
}

function deleteCourse(code) {
    if (!confirm('Delete course ' + code + '?')) return;
    const courses = getCourses().filter(c => c.code !== code);
    setCourses(courses);
    loadContent('courses');
}

/* Admin Request Management: Reply button opens reply modal; View shows details + reply history + status update. */
function bindRequestManagementActions() {
    const content = document.getElementById('content');
    if (!content) return;
    content.querySelectorAll('[data-action="reply"]').forEach(function(btn) {
        btn.addEventListener('click', function() {
            const id = parseInt(btn.getAttribute('data-req-id'), 10);
            document.getElementById('replyRequestId').value = id;
            document.getElementById('replyText').value = '';
            renderReplyHistory(id, 'replyHistoryList');
            openModal('replyModal');
        });
    });
    content.querySelectorAll('[data-action="view"]').forEach(function(btn) {
        btn.addEventListener('click', function() {
            const id = parseInt(btn.getAttribute('data-req-id'), 10);
            const req = getRequests().find(r => r.id === id);
            if (!req) return;
            document.getElementById('viewRequestBody').innerHTML = '<p><strong>#' + req.id + '</strong> ' + (REQUEST_TYPE_LABELS[req.type] || req.type) + '</p><p>' + (req.description || '') + '</p><p>Student: ' + (req.studentName || req.studentId) + ' | Date: ' + (req.date || '') + '</p>';
            document.getElementById('viewRequestStatus').value = req.status || 'pending';
            document.getElementById('viewRequestBody').setAttribute('data-request-id', id);
            renderReplyHistory(id, 'viewReplyHistory');
            openModal('viewRequestModal');
        });
    });
}

function renderReplyHistory(requestId, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const replies = getReplies().filter(r => r.requestId === requestId).sort((a, b) => (a.id - b.id));
    container.innerHTML = '<h4>Reply history</h4>' + (replies.length ? replies.map(function(r) {
        return '<div class="reply-item">' + r.text + '<div class="reply-meta">' + r.replyDate + ' – ' + (r.adminName || r.adminId) + '</div></div>';
    }).join('') : '<p>No replies yet.</p>');
}

function bindViewRequestModal() {
    const updateBtn = document.getElementById('updateStatusBtn');
    const openReplyBtn = document.getElementById('openReplyBtn');
    if (updateBtn) {
        updateBtn.addEventListener('click', function() {
            const body = document.getElementById('viewRequestBody');
            const id = parseInt(body.getAttribute('data-request-id'), 10);
            const status = document.getElementById('viewRequestStatus').value;
            const reqs = getRequests();
            const idx = reqs.findIndex(r => r.id === id);
            if (idx !== -1) {
                reqs[idx].status = status;
                setRequests(reqs);
            }
            closeModal('viewRequestModal');
            loadContent('requests');
        });
    }
    if (openReplyBtn) {
        openReplyBtn.addEventListener('click', function() {
            const body = document.getElementById('viewRequestBody');
            const id = parseInt(body.getAttribute('data-request-id'), 10);
            closeModal('viewRequestModal');
            document.getElementById('replyRequestId').value = id;
            document.getElementById('replyText').value = '';
            renderReplyHistory(id, 'replyHistoryList');
            openModal('replyModal');
        });
    }
}

/* Admin reply: saved to request (reply history); shows in admin modal and in student Request Status / History. */
function bindReplyModal() {
    const submitBtn = document.getElementById('submitReplyBtn');
    if (submitBtn) {
        submitBtn.addEventListener('click', function() {
            const requestId = parseInt(document.getElementById('replyRequestId').value, 10);
            const text = document.getElementById('replyText').value.trim();
            if (!text) return;
            const replies = getReplies();
            const newReply = {
                id: getNextReplyId(),
                requestId: requestId,
                text: text,
                replyDate: new Date().toISOString().slice(0, 10),
                adminId: currentUser.id,
                adminName: currentUser.name
            };
            replies.push(newReply);
            setReplies(replies);
            document.getElementById('replyText').value = '';
            renderReplyHistory(requestId, 'replyHistoryList');
            closeModal('replyModal');
            loadContent('requests');
        });
    }
}

function bindRequestForm() {
    const form = document.getElementById('requestForm');
    if (form) {
        form.addEventListener('submit', function(e) {
    e.preventDefault();
            const type = document.getElementById('requestType').value;
            const description = document.getElementById('requestDescription').value.trim();
            var keywordsEl = document.getElementById('requestKeywords');
            var keywords = [];
            if (keywordsEl) {
                for (var i = 0; i < keywordsEl.options.length; i++) {
                    if (keywordsEl.options[i].selected) keywords.push(keywordsEl.options[i].value);
                }
            }
            if (!type || !description) return;
            const reqs = getRequests();
            const student = getStudents().find(s => s.id === currentUser.id);
            reqs.push({
                id: getNextRequestId(),
                studentId: currentUser.id,
                studentName: (student && student.name) || currentUser.name,
                type: type,
                keywords: keywords,
                description: description,
                priority: REQUEST_PRIORITY[type] || 'non_urgent',  /* base priority; effective priority may escalate */
                date: new Date().toISOString().slice(0, 10),
                status: 'pending'
            });
            setRequests(reqs);
            closeModal('requestModal');
            form.reset();
            loadContent('requestStatus');
        });
    }
}

function bindAddCourseForm() {
    const form = document.getElementById('addCourseForm');
    if (form) {
        form.addEventListener('submit', function(e) {
    e.preventDefault();
            const code = document.getElementById('courseCode').value.trim();
            const name = document.getElementById('courseName').value.trim();
            const credits = parseInt(document.getElementById('courseCredits').value, 10) || 0;
            const lecturerId = document.getElementById('courseLecturer').value;
            const roomId = document.getElementById('courseRoom').value;
            const schedule = document.getElementById('courseSchedule').value.trim();
            const lecturer = getLecturers().find(l => l.id === lecturerId);
            const room = getRooms().find(r => r.id === roomId);
            const courses = getCourses();
            if (courses.some(c => c.code === code)) {
                alert('Course code already exists.');
                return;
            }
            courses.push({
                code: code,
                name: name,
                credits: credits,
                lecturerId: lecturerId,
                lecturerName: lecturer ? lecturer.name : lecturerId,
                roomId: roomId,
                roomName: room ? room.name : roomId,
                room: room ? room.name : roomId,
                schedule: schedule
            });
            setCourses(courses);
    closeModal('addCourseModal');
            form.reset();
    loadContent('courses');
});
    }
}

function bindTimetableForm() {
    var form = document.getElementById('timetableForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            if (!validateAvailabilityExists()) {
                alert('Cannot generate timetable. Lecturer availability is required.');
                return;
            }
            var semesterEl = document.getElementById('timetableSemester');
            var yearEl = document.getElementById('timetableYear');
            var semester = semesterEl ? semesterEl.value : '';
            var academicYear = yearEl ? yearEl.value : '';
            if (!semester || !academicYear) return;
            var result = generateTimetable(semester, academicYear);
            if (result.error) {
                alert(result.error);
                return;
            }
            saveTimetable(result.slots, result.unscheduled);
            var runs = getTimetable();
            runs.push({ semester: semester, academicYear: academicYear, generatedAt: new Date().toISOString().slice(0, 10) });
            setTimetable(runs);
            if (result.unscheduled && result.unscheduled.length > 0) {
                alert('Timetable generated with warnings. Unscheduled courses: ' + result.unscheduled.join(', '));
            } else {
                alert('Timetable generated for ' + semester + ' ' + academicYear + '.');
            }
            if (form.reset) form.reset();
            if (yearEl) yearEl.value = '2025-2026';
            closeModal('timetableModal');
            loadContent('timetable');
        });
    }
}

function bindTimetableModalButton() {
    var content = document.getElementById('content');
    if (!content) return;
    var btn = content.querySelector('#openTimetableModalBtn');
    if (btn) {
        btn.addEventListener('click', function() {
            openModal('timetableModal');
        });
    }
}

function bindAvailabilityForm() {
    const form = document.getElementById('availabilityForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const day = document.getElementById('availDay').value;
            const start = document.getElementById('availStart').value;
            const end = document.getElementById('availEnd').value;
            const semester = document.getElementById('availSemester').value.trim();
            const year = document.getElementById('availYear').value.trim();
            const avail = getAvailability();

            for (var i = 0; i < avail.length; i++) {
                var a = avail[i];
                var aDay = a.day_of_week || a.day;
                var aStart = a.start_time || a.startTime || '';
                var aEnd = a.end_time || a.endTime || '';
                var aSem = a.semester;
                var aYear = a.academic_year || a.academicYear;
                if (a.lecturerId === currentUser.id && aDay === day) {
                    var s1 = aStart.replace(/:/g, '');
                    var e1 = aEnd.replace(/:/g, '');
                    var s2 = (start || '').replace(/:/g, '');
                    var e2 = (end || '').replace(/:/g, '');
                    if (s1 < e2 && e1 > s2) {
                        alert('Time slot already added/overlapping.');
                        return;
                    }
                }
                if (aDay === day && aStart === start && aEnd === end && aSem === semester && aYear === year && a.lecturerId !== currentUser.id) {
                    alert('This time slot is already taken by another lecturer.');
                    return;
                }
            }

            avail.push({
                lecturerId: currentUser.id,
                day_of_week: day,
                start_time: start,
                end_time: end,
                semester: semester,
                academic_year: year
            });
            setAvailability(avail);
            closeModal('availabilityModal');
            form.reset();
            document.getElementById('availSemester').value = 'Fall 2026';
            document.getElementById('availYear').value = '2025-2026';
            loadContent('availability');
        });
    }
}

function bindCloseButtons() {
    document.querySelectorAll('.close-btn[data-close]').forEach(function(btn) {
        btn.addEventListener('click', function() {
            closeModal(btn.getAttribute('data-close'));
        });
    });
}

function bindSearchRequests() {
    const content = document.getElementById('content');
    if (!content) return;
    const doBtn = content.querySelector('#doSearchRequests');
    if (doBtn) {
        doBtn.addEventListener('click', function() {
            const sid = (content.querySelector('#searchStudentId') || {}).value.trim();
            const reqs = sid ? getRequests().filter(r => r.studentId === sid) : getRequests();
            const rows = reqs.map(function(r) {
                const pri = getEffectivePriority(r);
                return '<tr><td>#' + r.id + '</td><td>' + r.studentId + '</td><td>' + (r.studentName || '') + '</td><td>' + (REQUEST_TYPE_LABELS[r.type] || r.type) + '</td><td>' + pri + '</td><td>' + (r.status || '') + '</td><td>' + (r.date || '') + '</td></tr>';
            }).join('');
            const result = content.querySelector('#searchRequestsResult');
            if (result) result.innerHTML = '<table><thead><tr><th>ID</th><th>Student ID</th><th>Student Name</th><th>Type</th><th>Priority</th><th>Status</th><th>Date</th></tr></thead><tbody>' + rows + '</tbody></table>';
        });
    }
}

function bindReports() {
    const content = document.getElementById('content');
    if (!content) return;
    const btn = content.querySelector('#generateStudentReportBtn');
    if (btn) {
        btn.addEventListener('click', function() {
            const select = content.querySelector('#reportStudentId');
            const studentId = select ? select.value : '';
            const report = buildStudentProfileReport(studentId || null);
            const out = content.querySelector('#studentReportOutput');
            if (out) out.textContent = report || 'No data to display.';
        });
    }
}

function bindPaymentActions() {
    const content = document.getElementById('content');
    if (!content) return;
    content.querySelectorAll('[data-action="markPaid"]').forEach(function(btn) {
        btn.addEventListener('click', function() {
            const id = parseInt(btn.getAttribute('data-payment-id'), 10);
            const payments = getPayments();
            const idx = payments.findIndex(function(p) { return p.id === id; });
            if (idx !== -1) {
                payments[idx].status = 'paid';
                payments[idx].paidDate = new Date().toISOString().slice(0, 10);
                setPayments(payments);
                loadContent('payment');
            }
        });
    });
    const addBtn = content.querySelector('#addPaymentBtn');
    if (addBtn) {
        addBtn.addEventListener('click', function() {
            var sel = document.getElementById('paymentStudentId');
            if (sel) {
                sel.innerHTML = '<option value="">Select Student</option>' + getStudents().map(function(s) {
                    return '<option value="' + s.id + '">' + s.id + ' – ' + s.name + '</option>';
                }).join('');
            }
            openModal('addPaymentModal');
        });
    }
}

function bindUserManagement() {
    var content = document.getElementById('content');
    if (!content) return;
    var studentBtn = content.querySelector('#openAddStudentBtn');
    var lecturerBtn = content.querySelector('#openAddLecturerBtn');
    if (studentBtn) studentBtn.addEventListener('click', function() { openModal('addStudentModal'); });
    if (lecturerBtn) lecturerBtn.addEventListener('click', function() { openModal('addLecturerModal'); });
}

function bindEnterMarks() {
    var content = document.getElementById('content');
    if (!content) return;
    var saveBtn = content.querySelector('#saveMarkBtn');
    var markCourse = content.querySelector('#markCourse');
    var markStudent = content.querySelector('#markStudent');
    var markPercentage = content.querySelector('#markPercentage');
    var markGrade = content.querySelector('#markGrade');
    if (saveBtn) {
        saveBtn.addEventListener('click', function() {
            var courseCode = markCourse && markCourse.value ? markCourse.value.trim() : '';
            var studentId = markStudent && markStudent.value ? markStudent.value.trim() : '';
            var percentage = markPercentage && markPercentage.value !== '' ? parseInt(markPercentage.value, 10) : null;
            var grade = markGrade && markGrade.value ? markGrade.value : null;
            if (!courseCode || !studentId) {
                alert('Please select a course and a student.');
                return;
            }
            if ((percentage == null || isNaN(percentage)) && !grade) {
                alert('Please enter percentage or grade.');
                return;
            }
            var courses = getCourses();
            var course = courses.find(function(c) { return c.code === courseCode; });
            var courseName = course ? course.name : courseCode;
            if (currentRole === 'lecturer' && course && (course.lecturerId || course.lecturer_id) !== currentUser.id) {
                alert('You can only enter marks for your own courses.');
                return;
            }
            var studentCoursesMap = getStudentCourses();
            var enrolled = (studentCoursesMap[studentId] || []).indexOf(courseCode) !== -1;
            if (currentRole === 'lecturer' && !enrolled) {
                alert('This student is not enrolled in the selected course.');
                return;
            }
            var current = getResults();
            var results = {};
            try {
                var keys = Object.keys(current);
                for (var k = 0; k < keys.length; k++) {
                    var key = keys[k];
                    results[key] = Array.isArray(current[key]) ? current[key].slice() : [];
                }
            } catch (e) {}
            if (!results[studentId]) results[studentId] = [];
            var arr = results[studentId];
            var idx = arr.findIndex(function(r) { return (r.courseCode || r.course_code) === courseCode; });
            var entry = { courseCode: courseCode, courseName: courseName, percentage: percentage, grade: grade || '' };
            if (idx >= 0) arr[idx] = entry; else arr.push(entry);
            setResults(results);
            if (markPercentage) markPercentage.value = '';
            if (markGrade) markGrade.value = '';
            loadContent('enterMarks');
        });
    }
    content.querySelectorAll('[data-action="editMark"]').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var studentId = btn.getAttribute('data-student-id');
            var courseCode = btn.getAttribute('data-course-code');
            var results = getResults();
            var arr = results[studentId] || [];
            var r = arr.find(function(x) { return (x.courseCode || x.course_code) === courseCode; });
            if (!r) return;
            if (markCourse) markCourse.value = courseCode;
            if (markStudent) markStudent.value = studentId;
            if (markPercentage) markPercentage.value = r.percentage != null ? r.percentage : '';
            if (markGrade) markGrade.value = r.grade || '';
        });
    });
    if (currentRole === 'lecturer' && markCourse && markStudent) {
        markCourse.addEventListener('change', function() {
            var code = markCourse.value;
            var students = getStudents();
            var studentCoursesMap = getStudentCourses();
            var enrolled = students.filter(function(s) { return (studentCoursesMap[s.id] || []).indexOf(code) !== -1; });
            markStudent.innerHTML = '<option value="">Select student</option>' + enrolled.map(function(s) {
                return '<option value="' + s.id + '">' + s.id + ' – ' + s.name + '</option>';
            }).join('');
        });
    }
}

function bindAddStudentForm() {
    var form = document.getElementById('addStudentForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            var id = document.getElementById('studentId').value.trim();
            var name = document.getElementById('studentName').value.trim();
            var dob = document.getElementById('studentDob').value || null;
            var enrollmentDate = document.getElementById('studentEnrollmentDate').value || null;
            var program = document.getElementById('studentProgram').value.trim() || null;
            var studentNumber = document.getElementById('studentNumber').value.trim() || null;
            if (!id || !name) return;
            var users = getUsers();
            if (users.some(function(u) { return u.id === id; })) {
                alert('User ID already exists. Choose another.');
                return;
            }
            var students = getStudents();
            if (students.some(function(s) { return s.id === id; })) {
                alert('Student ID already exists.');
                return;
            }
            users.push({ id: id, name: name, role: 'student' });
            setUsers(users);
            students.push({ id: id, name: name, dob: dob, enrollmentDate: enrollmentDate, program: program, studentNumber: studentNumber });
            setStudents(students);
            var courses = getStudentCourses();
            courses[id] = [];
            setStudentCourses(courses);
            closeModal('addStudentModal');
            form.reset();
            loadContent('userManagement');
            alert('Student added. They can log in with ID and demo password 123.');
        });
    }
}

function bindAddLecturerForm() {
    var form = document.getElementById('addLecturerForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            var id = document.getElementById('lecturerId').value.trim();
            var name = document.getElementById('lecturerName').value.trim();
            var department = document.getElementById('lecturerDepartment').value.trim() || null;
            var staffNumber = document.getElementById('lecturerStaffNumber').value.trim() || null;
            if (!id || !name) return;
            var users = getUsers();
            if (users.some(function(u) { return u.id === id; })) {
                alert('User ID already exists. Choose another.');
                return;
            }
            var lecturers = getLecturers();
            if (lecturers.some(function(l) { return l.id === id; })) {
                alert('Lecturer ID already exists.');
                return;
            }
            users.push({ id: id, name: name, role: 'lecturer' });
            setUsers(users);
            lecturers.push({ id: id, name: name, department: department, staffNumber: staffNumber || id });
            setLecturers(lecturers);
            closeModal('addLecturerModal');
            form.reset();
            loadContent('userManagement');
            alert('Lecturer added. They can log in with ID and demo password 123.');
        });
    }
}

function bindAddPaymentForm() {
    var form = document.getElementById('addPaymentForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            var studentId = document.getElementById('paymentStudentId').value;
            var type = document.getElementById('paymentType').value;
            var amount = document.getElementById('paymentAmount').value.trim();
            var dueDate = document.getElementById('paymentDueDate').value;
            if (!studentId || !type || !amount) return;
            var payments = getPayments();
            payments.push({
                id: getNextPaymentId(),
                studentId: studentId,
                type: type,
                amount: amount,
                status: 'pending',
                dueDate: dueDate || '',
                paidDate: null
            });
            setPayments(payments);
            closeModal('addPaymentModal');
            form.reset();
            loadContent('payment');
        });
    }
}

function delegateContentClick() {
    const content = document.getElementById('content');
    if (!content) return;
    content.addEventListener('click', function(e) {
        const action = e.target.getAttribute('data-action');
        if (action === 'reply' || action === 'view') return;
    });
}

document.addEventListener('DOMContentLoaded', function() {
    runOnLoginPageInit();
    bindCloseButtons();
    bindReplyModal();
    bindViewRequestModal();
    bindRequestForm();
    bindAddCourseForm();
    bindTimetableForm();
    bindAvailabilityForm();

    const content = document.getElementById('content');
    if (content) {
        var observer = new MutationObserver(function() {
            bindRequestManagementActions();
            bindSearchRequests();
            bindTimetableModalButton();
            bindReports();
            bindPaymentActions();
            bindUserManagement();
            bindEnterMarks();
        });
        observer.observe(content, { childList: true, subtree: true });
    }

    setTimeout(function() {
        bindRequestManagementActions();
        bindSearchRequests();
        bindTimetableModalButton();
        bindReports();
        bindPaymentActions();
        bindUserManagement();
        bindEnterMarks();
    }, 500);

    bindAddPaymentForm();
    bindAddStudentForm();
    bindAddLecturerForm();
});

window.openModal = openModal;
window.closeModal = closeModal;
window.loadContent = loadContent;
window.loadDashboardContent = loadDashboardContent;
window.deleteCourse = deleteCourse;
