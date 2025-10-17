/**
 * Backend API wrapper for Employee Time Tracker
 * All functions are encapsulated in EmployeeAPI class
 */

class EmployeeAPI {
    constructor(baseUrl) {
        this.baseUrl = baseUrl;
    }

    /**
     * Generic POST request
     */
    async request(action, data = {}) {
        try {
            const res = await fetch(this.baseUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, ...data }),
            });

            if (!res.ok) throw new Error(`HTTP error: ${res.status}`);

            const result = await res.json();
            this.showMessage(result.message || 'Action completed', result.success ? 'success' : 'error');
            return result;
        } catch (err) {
            console.error(`Error (${action}):`, err);
            this.showMessage(`Network error: ${err.message}`, 'error');
            return { success: false, message: err.message };
        }
    }

    /**
     * Display message in the UI
     */
    showMessage(message, type) {
        const messageArea = document.getElementById('message-area') ||
                            document.getElementById('message-area-signup') ||
                            document.getElementById('generated-id-display');

        if (messageArea) {
            messageArea.textContent = message;
            messageArea.className = `message ${type}`;
            messageArea.classList.remove('hidden');
            setTimeout(() => {
                if (messageArea.id !== 'generated-id-display') {
                    messageArea.textContent = '';
                    messageArea.className = 'message';
                }
            }, 5000);
        } else {
            alert(message);
        }
    }

    // ------------------------ API METHODS ------------------------
    login(empId, password) { return this.request('loginUser', { empId, password }); }
    signup(empId, password) { return this.request('signupUser', { empId, password }); }
    recordAttendance(empId, type) { return this.request('recordAttendance', { empId, type }); }
    getAttendance(empId) { return this.request('getAttendanceData', { empId }); }
    createEmployee(name, position) { return this.request('createEmployee', { name, position }); }
    getAllEmployees() { return this.request('getAllEmployees'); }
    changePassword(empId, oldPassword, newPassword) { return this.request('changePassword', { empId, oldPassword, newPassword }); }
    fileLeave(empId, leaveType, startDate, endDate, reason) { return this.request('fileLeave', { empId, leaveType, startDate, endDate, reason }); }
    getLeaveData(empId) { return this.request('getLeaveData', { empId }); }
    getPayrollData(empId) { return this.request('getPayrollData', { empId }); }
    getLeaveRequests() { return this.request('getLeaveRequests'); }
    approveLeave(requestId) { return this.request('approveLeave', { requestId }); }
    rejectLeave(requestId) { return this.request('rejectLeave', { requestId }); }
}

// ------------------------ INIT ------------------------
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwTXdsvBK1U4WbC9WSRLTzmElPPCfSl5mfVaGjW-fyAhRZvnokePqOxg5tXoFyjW3fuxg/exec';
const api = new EmployeeAPI(WEB_APP_URL);
