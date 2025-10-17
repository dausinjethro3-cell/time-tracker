document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname.split("/").pop();
    const loggedInEmployeeId = sessionStorage.getItem('employeeId');

    // ---------------- LOGIN & SIGNUP ----------------
    if (currentPage === 'index.html' || currentPage === '') {
        const loginContainer = document.getElementById('login-container');
        const signupContainer = document.getElementById('signup-container');
        const showSignupLink = document.getElementById('show-signup-link');
        const showLoginLink = document.getElementById('show-login-link');
        const loginForm = document.getElementById('login-form');
        const signupForm = document.getElementById('signup-form');

        // Toggle visibility
        showSignupLink.addEventListener('click', (e) => {
            e.preventDefault();
            loginContainer.classList.add('hidden');
            signupContainer.classList.remove('hidden');
            document.getElementById('message-area').textContent = '';
        });

        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            signupContainer.classList.add('hidden');
            loginContainer.classList.remove('hidden');
            document.getElementById('message-area-signup').textContent = '';
        });

        // LOGIN
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const empId = document.getElementById('login-employee-id').value;
            const password = document.getElementById('login-password').value;

            const response = await api.login(empId, password); // Use api instance

            if (response.success) {
                sessionStorage.setItem('employeeId', response.data.employeeId);
                sessionStorage.setItem('employeeName', response.data.name);
                sessionStorage.setItem('role', response.data.role);

                if (response.data.role === 'Employer') {
                    window.location.href = 'employer-dashboard.html';
                } else {
                    window.location.href = 'employee-dashboard.html';
                }
            }
            // showMessage handled inside api.login()
        });

        // SIGNUP
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const empId = document.getElementById('signup-employee-id').value;
            const password = document.getElementById('signup-password').value;
            const repeatPassword = document.getElementById('signup-repeat-password').value;

            if (password !== repeatPassword) {
                const msgArea = document.getElementById('message-area-signup');
                msgArea.textContent = 'Passwords do not match!';
                msgArea.className = 'message error';
                return;
            }

            const response = await api.signup(empId, password);

            if (response.success) {
                alert('Sign Up Successful! Please log in.');
                signupContainer.classList.add('hidden');
                loginContainer.classList.remove('hidden');
                loginForm.reset();
                signupForm.reset();
                document.getElementById('message-area-signup').textContent = '';
            } else {
                const msgArea = document.getElementById('message-area-signup');
                msgArea.textContent = response.message;
                msgArea.className = 'message error';
            }
        });
    }

    // ---------------- DASHBOARDS ----------------
    if (currentPage.includes('dashboard')) {
        const logoutBtn = document.getElementById('logout-btn');
        const sidebar = document.getElementById('sidebar');
        const navLinks = document.querySelectorAll('.nav-link');
        const contentSections = document.querySelectorAll('.content-section');

        if (!loggedInEmployeeId) {
            alert('You are not logged in. Redirecting to login page.');
            window.location.href = 'index.html';
            return;
        }

        // Logout
        logoutBtn.addEventListener('click', () => {
            sessionStorage.clear();
            window.location.href = 'index.html';
        });

        // Navigation
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionId = link.getAttribute('data-section');
                if (!sectionId) return;

                navLinks.forEach(nav => nav.classList.remove('active'));
                link.classList.add('active');

                contentSections.forEach(section => {
                    section.classList.toggle('hidden', section.id !== sectionId);
                    if (section.id === sectionId) loadSectionData(sectionId);
                });

                if (sidebar.classList.contains('show')) sidebar.classList.remove('show');
            });
        });

        function loadSectionData(sectionId) {
            switch (sectionId) {
                case 'attendance': loadAttendance(); break;
                case 'leave': loadLeaveData(); break;
                case 'payroll': loadPayrollData(); break;
                case 'employee-management': loadEmployees(); break;
                case 'leave-requests': loadLeaveRequests(); break;
            }
        }
    }

    // ---------------- EMPLOYEE DASHBOARD ----------------
    if (currentPage === 'employee-dashboard.html') {
        const welcomeMessage = document.getElementById('welcome-message');
        const clockDisplay = document.getElementById('clock');
        const clockInBtn = document.getElementById('clock-in-btn');
        const clockOutBtn = document.getElementById('clock-out-btn');
        const attendanceTableBody = document.querySelector('#attendance-table tbody');
        const leaveForm = document.getElementById('leave-request-form');
        const payrollTableBody = document.querySelector('#payroll-table tbody');

        const employeeName = sessionStorage.getItem('employeeName') || 'Employee';
        const hour = new Date().getHours();
        welcomeMessage.textContent = `Good ${hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening'}, ${employeeName}!`;

        setInterval(() => { clockDisplay.textContent = new Date().toLocaleTimeString(); }, 1000);

        // Clock In/Out
        clockInBtn.addEventListener('click', async () => {
            await api.recordAttendance(loggedInEmployeeId, 'clockIn');
            loadAttendance();
        });
        clockOutBtn.addEventListener('click', async () => {
            await api.recordAttendance(loggedInEmployeeId, 'clockOut');
            loadAttendance();
        });

        // Attendance Table
        window.loadAttendance = async () => {
            const res = await api.getAttendance(loggedInEmployeeId);
            attendanceTableBody.innerHTML = '';
            if (res.success && res.data.length) {
                res.data.forEach(r => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td>${r.date}</td><td>${r.clockIn}</td><td>${r.clockOut}</td><td>${r.status}</td>`;
                    attendanceTableBody.appendChild(tr);
                });
            } else {
                attendanceTableBody.innerHTML = '<tr><td colspan="4">No attendance records found.</td></tr>';
            }
        };

        // Leave Form
        leaveForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const leaveType = document.getElementById('leave-type').value;
            const startDate = document.getElementById('leave-start-date').value;
            const endDate = document.getElementById('leave-end-date').value;
            const reason = document.getElementById('leave-reason').value;

            await api.fileLeave(loggedInEmployeeId, leaveType, startDate, endDate, reason);
            leaveForm.reset();
            loadLeaveData();
        });

        // Payroll
        window.loadPayrollData = async () => {
            const res = await api.getPayrollData(loggedInEmployeeId);
            payrollTableBody.innerHTML = '';
            if (res.success && res.data.length) {
                res.data.forEach(r => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td>${r.period}</td><td>$${r.gross}</td><td>$${r.deductions}</td><td>$${r.net}</td>`;
                    payrollTableBody.appendChild(tr);
                });
            } else {
                payrollTableBody.innerHTML = '<tr><td colspan="4">No payroll data found.</td></tr>';
            }
        };

        // Initial load
        loadAttendance();
        loadLeaveData();
        loadPayrollData();
    }

    // ---------------- EMPLOYER DASHBOARD ----------------
    if (currentPage === 'employer-dashboard.html') {
        const createEmployeeForm = document.getElementById('create-employee-form');
        const employeesTableBody = document.querySelector('#employees-table tbody');
        const leaveRequestsTableBody = document.querySelector('#leave-requests-table tbody');

        createEmployeeForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('employee-name').value;
            const position = document.getElementById('employee-position').value;

            const res = await api.createEmployee(name, position);
            if (res.success) {
                createEmployeeForm.reset();
                loadEmployees();
            }
        });

        window.loadEmployees = async () => {
            const res = await api.getAllEmployees();
            employeesTableBody.innerHTML = '';
            if (res.success && res.data.length) {
                res.data.forEach(emp => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td>${emp.id}</td><td>${emp.name}</td><td>${emp.position}</td>`;
                    employeesTableBody.appendChild(tr);
                });
            } else {
                employeesTableBody.innerHTML = '<tr><td colspan="4">No employees found.</td></tr>';
            }
        };

        window.loadLeaveRequests = async () => {
            const res = await api.getLeaveRequests();
            leaveRequestsTableBody.innerHTML = '';
            if (res.success && res.data.length) {
                res.data.forEach(req => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${req.empId}</td><td>${req.type}</td><td>${req.dates}</td><td>${req.reason}</td>
                        <td>
                            <button class="btn-approve" data-id="${req.id}">Approve</button>
                            <button class="btn-reject" data-id="${req.id}">Reject</button>
                        </td>`;
                    leaveRequestsTableBody.appendChild(tr);
                });
            } else {
                leaveRequestsTableBody.innerHTML = '<tr><td colspan="5">No pending leave requests.</td></tr>';
            }
        };

        leaveRequestsTableBody.addEventListener('click', async (e) => {
            const id = e.target.getAttribute('data-id');
            if (!id) return;

            if (e.target.classList.contains('btn-approve')) await api.approveLeave(id);
            else if (e.target.classList.contains('btn-reject')) await api.rejectLeave(id);

            loadLeaveRequests();
        });

        // Initial load
        loadEmployees();
        loadLeaveRequests();
    }
});
