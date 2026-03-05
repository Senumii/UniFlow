// Mock Data
let currentUser = null;
let currentRole = null;

// Sample Data
const users = [
    { id: 'STU001', name: 'John Doe', role: 'student', department: 'Computer Science', active: true },
    { id: 'STU002', name: 'Jane Smith', role: 'student', department: 'Mathematics', active: true },
    { id: 'LEC001', name: 'Dr. Robert Johnson', role: 'lecturer', department: 'Computer Science', active: true },
    { id: 'LEC002', name: 'Prof. Sarah Williams', role: 'lecturer', department: 'Mathematics', active: true },
    { id: 'ADM001', name: 'Admin User', role: 'admin', department: 'Administration', active: true }
];

const courses = [
    { code: 'CS101', name: 'Introduction to Programming', credits: 3, lecturer: 'Dr. Robert Johnson', room: 'Room 101', schedule: 'Mon 10:00-12:00' },
    { code: 'CS201', name: 'Data Structures', credits: 4, lecturer: 'Dr. Robert Johnson', room: 'Room 102', schedule: 'Wed 14:00-16:00' },
    { code: 'MATH101', name: 'Calculus I', credits: 3, lecturer: 'Prof. Sarah Williams', room: 'Room 201', schedule: 'Tue 09:00-11:00' }
];

const requests = [
    { id: 1, student: 'John Doe', type: 'timetable', description: 'Schedule conflict with CS101', keywords: ['urgent', 'schedule'], priority: 'urgent', status: 'pending' },
    { id: 2, student: 'Jane Smith', type: 'result', description: 'Grade recheck for MATH101', keywords: ['grade'], priority: 'medium', status: 'in-progress' }
];

const rooms = [
    { id: 1, name: 'Room 101', capacity: 50, building: 'Main Building' },
    { id: 2, name: 'Room 102', capacity: 40, building: 'Main Building' },
    { id: 3, name: 'Room 201', capacity: 60, building: 'Science Block' }
];

const payments = [
    { studentId: 'STU001', status: 'paid', amount: 5000, date: '2024-01-15' },
    { studentId: 'STU002', status: 'pending', amount: 5000, date: '2024-01-20' }
];

// Login Handler
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const userId = document.getElementById('userId').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('userRole').value;

    // Simple authentication (in real app, this would be server-side)
    const user = users.find(u => u.id === userId && u.role === role);
    
    if (user) {
        currentUser = user;
        currentRole = role;
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('dashboard').classList.add('active');
        document.getElementById('currentUser').textContent = `Welcome, ${user.name}`;
        document.getElementById('userRoleDisplay').textContent = `Role: ${role.charAt(0).toUpperCase() + role.slice(1)}`;
        
        loadSidebar(role);
        loadDashboardContent(role);
    } else {
        alert('Invalid credentials. Demo IDs: STU001, LEC001, ADM001 with any password');
    }
});

// Logout
function logout() {
    currentUser = null;
    currentRole = null;
    document.getElementById('dashboard').classList.remove('active');
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('loginForm').reset();
}

// Load Sidebar based on role
function loadSidebar(role) {
    const sidebar = document.getElementById('sidebar');
    let menuItems = [];

    switch(role) {
        case 'admin':
            menuItems = [
                { name: 'Dashboard', icon: '📊', action: 'dashboard' },
                { name: 'User Management', icon: '👥', action: 'users' },
                { name: 'Course Management', icon: '📚', action: 'courses' },
                { name: 'Timetable Generation', icon: '⏰', action: 'timetable' },
                { name: 'Request Management', icon: '📝', action: 'requests' },
                { name: 'Room Management', icon: '🏛️', action: 'rooms' },
                { name: 'Payment Management', icon: '💰', action: 'payments' },
                { name: 'Reports', icon: '📈', action: 'reports' }
            ];
            break;
        case 'lecturer':
            menuItems = [
                { name: 'Dashboard', icon: '📊', action: 'dashboard' },
                { name: 'My Timetable', icon: '⏰', action: 'myTimetable' },
                { name: 'Upload Results', icon: '📝', action: 'results' },
                { name: 'Availability', icon: '✓', action: 'availability' },
                { name: 'Requests', icon: '📨', action: 'lecturerRequests' }
            ];
            break;
        case 'student':
            menuItems = [
                { name: 'Dashboard', icon: '📊', action: 'dashboard' },
                { name: 'My Timetable', icon: '⏰', action: 'myTimetable' },
                { name: 'My Courses', icon: '📚', action: 'myCourses' },
                { name: 'Results', icon: '📝', action: 'myResults' },
                { name: 'Submit Request', icon: '📨', action: 'submitRequest' },
                { name: 'Request Status', icon: '✓', action: 'requestStatus' },
                { name: 'Payment Status', icon: '💰', action: 'paymentStatus' }
            ];
            break;
        case 'staff':
            menuItems = [
                { name: 'Dashboard', icon: '📊', action: 'dashboard' },
                { name: 'Student Records', icon: '👥', action: 'studentRecords' },
                { name: 'Enrollment', icon: '📝', action: 'enrollment' },
                { name: 'Requests', icon: '📨', action: 'manageRequests' },
                { name: 'Payments', icon: '💰', action: 'managePayments' }
            ];
            break;
    }

    let menuHTML = '<ul class="sidebar-menu">';
    menuItems.forEach(item => {
        menuHTML += `<li onclick="loadContent('${item.action}')">${item.icon} ${item.name}</li>`;
    });
    menuHTML += '</ul>';
    sidebar.innerHTML = menuHTML;
}

// Load Content based on action
function loadContent(action) {
    const content = document.getElementById('content');
    
    switch(action) {
        case 'dashboard':
            content.innerHTML = getDashboardContent();
            break;
        case 'users':
            content.innerHTML = getUserManagementContent();
            break;
        case 'courses':
            content.innerHTML = getCourseManagementContent();
            break;
        case 'timetable':
            content.innerHTML = getTimetableContent();
            break;
        case 'requests':
            content.innerHTML = getRequestManagementContent();
            break;
        case 'rooms':
            content.innerHTML = getRoomManagementContent();
            break;
        case 'payments':
            content.innerHTML = getPaymentManagementContent();
            break;
        case 'reports':
            content.innerHTML = getReportsContent();
            break;
        case 'myCourses':
            content.innerHTML = getMyCoursesContent();
            break;
        case 'myResults':
            content.innerHTML = getMyResultsContent();
            break;
        case 'submitRequest':
            openRequestModal();
            break;
        case 'requestStatus':
            content.innerHTML = getRequestStatusContent();
            break;
        case 'paymentStatus':
            content.innerHTML = getPaymentStatusContent();
            break;
        default:
            content.innerHTML = `<div class="card"><h3>Coming Soon</h3></div>`;
            break;
    }
}

// Dashboard Content
function getDashboardContent() {
    if (currentRole === 'admin') {
        return `
            <div class="cards-container">
                <div class="card"><h3>Total Students</h3><div class="number">2,456</div></div>
                <div class="card"><h3>Active Courses</h3><div class="number">128</div></div>
                <div class="card"><h3>Pending Requests</h3><div class="number">23</div></div>
                <div class="card"><h3>Urgent Issues</h3><div class="number">5</div></div>
            </div>
        `;
    } else if (currentRole === 'student') {
        return `
            <div class="cards-container">
                <div class="card"><h3>Enrolled Courses</h3><div class="number">5</div></div>
                <div class="card"><h3>Pending Requests</h3><div class="number">2</div></div>
                <div class="card"><h3>Next Class</h3><div class="number">CS101</div><small>Room 101, 10:00 AM</small></div>
                <div class="card"><h3>Payment Status</h3><div class="number" style="color: var(--success)">Paid</div></div>
            </div>
            <div class="table-container">
                <h2>Today's Schedule</h2>
                <div class="timetable-grid">
                    <div class="timetable-header">Time</div>
                    <div class="timetable-header">Monday</div>
                    <div class="timetable-header">Tuesday</div>
                    <div class="timetable-header">Wednesday</div>
                    <div class="timetable-header">Thursday</div>
                    <div class="timetable-header">Friday</div>

                    <div class="timetable-time">09:00 - 10:00</div>
                    <div class="timetable-cell"></div>
                    <div class="timetable-cell"><div class="course">MATH101</div><div class="room">Room 201</div></div>
                    <div class="timetable-cell"></div>
                    <div class="timetable-cell"></div>
                    <div class="timetable-cell"></div>

                    <div class="timetable-time">10:00 - 12:00</div>
                    <div class="timetable-cell"><div class="course">CS101</div><div class="room">Room 101</div></div>
                    <div class="timetable-cell"></div>
                    <div class="timetable-cell"></div>
                    <div class="timetable-cell"></div>
                    <div class="timetable-cell"></div>

                    <div class="timetable-time">14:00 - 16:00</div>
                    <div class="timetable-cell"></div>
                    <div class="timetable-cell"></div>
                    <div class="timetable-cell"><div class="course">CS201</div><div class="room">Room 102</div></div>
                    <div class="timetable-cell"></div>
                    <div class="timetable-cell"></div>
                </div>
            </div>
        `;
    }
    return `<div class="card"><h3>Dashboard</h3></div>`;
}

// User Management
function getUserManagementContent() {
    return `
        <div class="table-container">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2>User Management</h2>
                <button class="btn btn-success" onclick="openModal('addUserModal')">+ Add User</button>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>User ID</th>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(user => `
                        <tr>
                            <td>${user.id}</td>
                            <td>${user.name}</td>
                            <td>${user.role}</td>
                            <td>${user.department}</td>
                            <td><span class="status-badge ${user.active ? 'status-completed' : 'status-pending'}">${user.active ? 'Active' : 'Inactive'}</span></td>
                            <td>
                                <button class="btn btn-primary" onclick="editUser('${user.id}')">Edit</button>
                                <button class="btn btn-warning" onclick="toggleUserStatus('${user.id}')">${user.active ? 'Deactivate' : 'Activate'}</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Course Management
function getCourseManagementContent() {
    return `
        <div class="table-container">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2>Course Management</h2>
                <button class="btn btn-success" onclick="openModal('addCourseModal')">+ Add Course</button>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Credits</th>
                        <th>Lecturer</th>
                        <th>Room</th>
                        <th>Schedule</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${courses.map(course => `
                        <tr>
                            <td>${course.code}</td>
                            <td>${course.name}</td>
                            <td>${course.credits}</td>
                            <td>${course.lecturer}</td>
                            <td>${course.room}</td>
                            <td>${course.schedule}</td>
                            <td>
                                <button class="btn btn-primary" onclick="editCourse('${course.code}')">Edit</button>
                                <button class="btn btn-warning" onclick="deleteCourse('${course.code}')">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Timetable Generation
function getTimetableContent() {
    return `
        <div class="cards-container">
            <div class="card"><h3>Total Courses</h3><div class="number">128</div></div>
            <div class="card"><h3>Available Rooms</h3><div class="number">45</div></div>
            <div class="card"><h3>Lecturers</h3><div class="number">86</div></div>
            <div class="card"><h3>Clash-free Timetables</h3><div class="number">3</div></div>
        </div>

        <div class="table-container">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2>Timetable Generation</h2>
                <button class="btn btn-success" onclick="openModal('timetableModal')">Generate New Timetable</button>
            </div>

            <h3 style="margin:20px 0;">Generated Timetables</h3>
            <table>
                <thead>
                    <tr>
                        <th>Semester</th>
                        <th>Generated Date</th>
                        <th>Status</th>
                        <th>Clashes Found</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Fall 2024</td>
                        <td>2024-01-15</td>
                        <td><span class="status-badge status-completed">Published</span></td>
                        <td>0</td>
                        <td><button class="btn btn-primary">View</button> <button class="btn btn-warning">Regenerate</button></td>
                    </tr>
                    <tr>
                        <td>Spring 2024</td>
                        <td>2023-12-10</td>
                        <td><span class="status-badge status-completed">Published</span></td>
                        <td>0</td>
                        <td><button class="btn btn-primary">View</button> <button class="btn btn-warning">Regenerate</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
}

// Request Management
function getRequestManagementContent() {
    return `
        <div class="cards-container">
            <div class="card"><h3>Total Requests</h3><div class="number">156</div></div>
            <div class="card"><h3>Urgent</h3><div class="number" style="color: var(--danger)">23</div></div>
            <div class="card"><h3>Medium Priority</h3><div class="number" style="color: var(--warning)">78</div></div>
            <div class="card"><h3>Non-Urgent</h3><div class="number" style="color: var(--success)">55</div></div>
        </div>

        <div class="table-container">
            <h2>Request Prioritization</h2>
            <table>
                <thead>
                    <tr>
                        <th>Priority</th>
                        <th>Request ID</th>
                        <th>Student</th>
                        <th>Type</th>
                        <th>Keywords</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${requests.map(req => `
                        <tr>
                            <td><span class="status-badge status-${req.priority === 'urgent' ? 'urgent' : req.priority === 'medium' ? 'medium' : 'nonurgent'}">${req.priority}</span></td>
                            <td>#${req.id}</td>
                            <td>${req.student}</td>
                            <td>${req.type}</td>
                            <td>${req.keywords.join(', ')}</td>
                            <td><span class="status-badge status-${req.status === 'pending' ? 'pending' : req.status === 'in-progress' ? 'progress' : 'completed'}">${req.status}</span></td>
                            <td>
                                <button class="btn btn-primary" onclick="updateRequestPriority(${req.id})">Update Priority</button>
                                <button class="btn btn-success" onclick="updateRequestStatus(${req.id})">Update Status</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Room Management
function getRoomManagementContent() {
    return `
        <div class="table-container">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2>Room Management</h2>
                <button class="btn btn-success" onclick="addRoom()">+ Add Room</button>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Room ID</th>
                        <th>Room Name</th>
                        <th>Building</th>
                        <th>Capacity</th>
                        <th>Facilities</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${rooms.map(room => `
                        <tr>
                            <td>${room.id}</td>
                            <td>${room.name}</td>
                            <td>${room.building}</td>
                            <td>${room.capacity}</td>
                            <td>Projector, Whiteboard</td>
                            <td><span class="status-badge status-completed">Available</span></td>
                            <td>
                                <button class="btn btn-primary" onclick="editRoom(${room.id})">Edit</button>
                                <button class="btn btn-warning" onclick="deleteRoom(${room.id})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Payment Management
function getPaymentManagementContent() {
    return `
        <div class="table-container">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2>Payment Management</h2>
                <button class="btn btn-success" onclick="updatePaymentStatus()">Update Status</button>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Student ID</th>
                        <th>Student Name</th>
                        <th>Amount</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Last Updated</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${payments.map(payment => {
                        const student = users.find(u => u.id === payment.studentId);
                        return `
                            <tr>
                                <td>${payment.studentId}</td>
                                <td>${student ? student.name : 'Unknown'}</td>
                                <td>$${payment.amount}</td>
                                <td>2024-02-15</td>
                                <td><span class="status-badge ${payment.status === 'paid' ? 'status-completed' : 'status-pending'}">${payment.status}</span></td>
                                <td>${payment.date}</td>
                                <td>
                                    <button class="btn btn-primary" onclick="togglePaymentStatus('${payment.studentId}')">
                                        ${payment.status === 'paid' ? 'Mark Pending' : 'Mark Paid'}
                                    </button>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Reports
function getReportsContent() {
    return `
        <div class="cards-container">
            <div class="card"><h3>Enrollment Statistics</h3><div class="number">2,456</div><small>Total Students</small></div>
            <div class="card"><h3>Course Load</h3><div class="number">128</div><small>Active Courses</small></div>
            <div class="card"><h3>Request Analytics</h3><div class="number">156</div><small>Total Requests</small></div>
            <div class="card"><h3>Performance Summary</h3><div class="number">3.2</div><small>Average GPA</small></div>
        </div>

        <div class="table-container" style="margin-top: 20px;">
            <h2>Generate Reports</h2>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:15px;">
                <button class="btn btn-primary" onclick="generateReport('enrollment')">Enrollment Report</button>
                <button class="btn btn-primary" onclick="generateReport('requests')">Requests Report</button>
                <button class="btn btn-primary" onclick="generateReport('performance')">Performance Report</button>
                <button class="btn btn-primary" onclick="generateReport('workload')">Workload Report</button>
                <button class="btn btn-primary" onclick="generateReport('payments')">Payments Report</button>
                <button class="btn btn-primary" onclick="generateReport('timetable')">Timetable Report</button>
            </div>

            <div style="margin-top: 30px;">
                <h3>Student Academic Report</h3>
                <div style="display:flex; gap:10px; margin-top:15px;">
                    <input type="text" placeholder="Enter Student ID" class="form-group" style="flex:1;">
                    <button class="btn btn-success" onclick="generateStudentReport()">Generate</button>
                </div>
            </div>
        </div>
    `;
}

// Student: My Courses
function getMyCoursesContent() {
    return `
        <div class="table-container">
            <h2>My Enrolled Courses</h2>
            <table>
                <thead>
                    <tr>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Credits</th>
                        <th>Lecturer</th>
                        <th>Schedule</th>
                        <th>Room</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    <tr><td>CS101</td><td>Introduction to Programming</td><td>3</td><td>Dr. Robert Johnson</td><td>Mon 10:00-12:00</td><td>Room 101</td><td><span class="status-badge status-completed">Active</span></td></tr>
                    <tr><td>CS201</td><td>Data Structures</td><td>4</td><td>Dr. Robert Johnson</td><td>Wed 14:00-16:00</td><td>Room 102</td><td><span class="status-badge status-completed">Active</span></td></tr>
                    <tr><td>MATH101</td><td>Calculus I</td><td>3</td><td>Prof. Sarah Williams</td><td>Tue 09:00-11:00</td><td>Room 201</td><td><span class="status-badge status-completed">Active</span></td></tr>
                </tbody>
            </table>
        </div>
    `;
}

// Student: My Results
function getMyResultsContent() {
    return `
        <div class="table-container">
            <h2>My Results</h2>
            <table>
                <thead>
                    <tr>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Credits</th>
                        <th>Grade</th>
                        <th>Percentage</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    <tr><td>CS101</td><td>Introduction to Programming</td><td>3</td><td>A</td><td>85%</td><td><span class="status-badge status-completed">Published</span></td></tr>
                    <tr><td>CS201</td><td>Data Structures</td><td>4</td><td>B+</td><td>78%</td><td><span class="status-badge status-completed">Published</span></td></tr>
                    <tr><td>MATH101</td><td>Calculus I</td><td>3</td><td>-</td><td>-</td><td><span class="status-badge status-pending">Pending</span></td></tr>
                </tbody>
            </table>
        </div>
    `;
}

// Student: Request Status
function getRequestStatusContent() {
    return `
        <div class="table-container">
            <h2>My Request Status</h2>
            <table>
                <thead>
                    <tr>
                        <th>Request ID</th>
                        <th>Type</th>
                        <th>Description</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Submitted Date</th>
                        <th>Last Updated</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>#REQ001</td>
                        <td>Timetable Issue</td>
                        <td>Schedule conflict with CS101 and MATH101</td>
                        <td><span class="status-badge status-urgent">Urgent</span></td>
                        <td><span class="status-badge status-progress">In Progress</span></td>
                        <td>2024-01-15</td>
                        <td>2024-01-16</td>
                    </tr>
                    <tr>
                        <td>#REQ002</td>
                        <td>Result Re-check</td>
                        <td>Requesting re-evaluation of CS101 final exam</td>
                        <td><span class="status-badge status-medium">Medium</span></td>
                        <td><span class="status-badge status-pending">Pending</span></td>
                        <td>2024-01-14</td>
                        <td>2024-01-14</td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
}

// Student: Payment Status
function getPaymentStatusContent() {
    return `
        <div class="cards-container">
            <div class="card"><h3>Current Status</h3><div class="number" style="color: var(--success)">PAID</div><small>Next Due: Feb 15, 2024</small></div>
            <div class="card"><h3>Total Paid</h3><div class="number">$5,000</div><small>Academic Year 2024</small></div>
            <div class="card"><h3>Outstanding</h3><div class="number">$0</div><small>Clear Status</small></div>
        </div>

        <div class="table-container" style="margin-top: 20px;">
            <h2>Payment History</h2>
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Receipt</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>2024-01-15</td>
                        <td>Tuition Fee - Spring 2024</td>
                        <td>$5,000</td>
                        <td><span class="status-badge status-completed">Paid</span></td>
                        <td><button class="btn btn-primary">Download</button></td>
                    </tr>
                    <tr>
                        <td>2023-09-10</td>
                        <td>Tuition Fee - Fall 2023</td>
                        <td>$5,000</td>
                        <td><span class="status-badge status-completed">Paid</span></td>
                        <td><button class="btn btn-primary">Download</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function openRequestModal() {
    openModal('requestModal');
}

// Form Submissions
document.getElementById('requestForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Request submitted successfully! It will be prioritized based on keywords.');
    closeModal('requestModal');
});

document.getElementById('addUserForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    alert('User added successfully!');
    closeModal('addUserModal');
    loadContent('users');
});

document.getElementById('addCourseForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Course added successfully!');
    closeModal('addCourseModal');
    loadContent('courses');
});

document.getElementById('timetableForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Timetable generated successfully with no clashes!');
    closeModal('timetableModal');
});

// Action Functions
function editUser(userId) {
    alert(`Edit user: ${userId}`);
}

function toggleUserStatus(userId) {
    alert(`Toggle status for user: ${userId}`);
}

function editCourse(courseCode) {
    alert(`Edit course: ${courseCode}`);
}

function deleteCourse(courseCode) {
    if (confirm(`Delete course: ${courseCode}?`)) {
        alert('Course deleted');
    }
}

function updateRequestStatus(requestId) {
    alert(`Update status for request: ${requestId}`);
}

function updateRequestPriority(requestId) {
    alert(`Update priority for request: ${requestId}`);
}

function addRoom() {
    alert('Add new room functionality');
}

function editRoom(roomId) {
    alert(`Edit room: ${roomId}`);
}

function deleteRoom(roomId) {
    if (confirm(`Delete room: ${roomId}?`)) {
        alert('Room deleted');
    }
}

function togglePaymentStatus(studentId) {
    alert(`Toggle payment status for: ${studentId}`);
}

function updatePaymentStatus() {
    alert('Update payment status for multiple students');
}

function generateReport(reportType) {
    alert(`Generating ${reportType} report...`);
}

function generateStudentReport() {
    alert('Generating student academic report...');
}

// Load initial dashboard content based on role
function loadDashboardContent(role) {
    loadContent('dashboard');
}

// Make functions global
window.loadContent = loadContent;
window.openModal = openModal;
window.closeModal = closeModal;
window.openRequestModal = openRequestModal;
window.editUser = editUser;
window.toggleUserStatus = toggleUserStatus;
window.editCourse = editCourse;
window.deleteCourse = deleteCourse;
window.updateRequestStatus = updateRequestStatus;
window.updateRequestPriority = updateRequestPriority;
window.addRoom = addRoom;
window.editRoom = editRoom;
window.deleteRoom = deleteRoom;
window.togglePaymentStatus = togglePaymentStatus;
window.updatePaymentStatus = updatePaymentStatus;
window.generateReport = generateReport;
window.generateStudentReport = generateStudentReport;
window.logout = logout;

// Initialize with login page visible
document.getElementById('dashboard').classList.remove('active');
document.getElementById('loginPage').style.display = 'flex';