// Shared Logic
const userId = localStorage.getItem('vax_userId');

function logout() {
    localStorage.removeItem('vax_userId');
    window.location.href = 'index.html';
}

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.form-container').forEach(f => f.classList.remove('active'));

    // Find button by onclick text or index? Simplified:
    const regex = new RegExp(tab, 'i');
    const btns = Array.from(document.querySelectorAll('.tab-btn'));
    const btn = btns.find(b => b.getAttribute('onclick').includes(tab));
    if (btn) btn.classList.add('active');

    document.getElementById(`${tab}-form`).classList.add('active');
}

// Auto-fill Current Date & Auto-Login Check
document.addEventListener('DOMContentLoaded', () => {
    // 1. Auto-Login Check
    const userId = localStorage.getItem('vax_userId');
    if (userId && window.location.pathname.endsWith('index.html')) {
        window.location.href = 'edit.html';
        return; // Stop execution
    }

    // 2. Date Fill
    const now = new Date();
    const localISODate = now.toISOString().slice(0, 10); // YYYY-MM-DD

    const inputs = document.querySelectorAll('input[type="date"]');
    inputs.forEach(input => {
        if (!input.value) input.value = localISODate;
    });
});

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const dateInput = document.getElementById('reg-dob').value;
    const email = document.getElementById('reg-email').value;

    // Append current system time to the selected date for the demo timer
    const now = new Date();
    const timePart = now.toTimeString().split(' ')[0]; // HH:MM:SS
    const fullDob = `${dateInput}T${timePart}`;

    try {
        const res = await fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ childName: name, dob: fullDob, parentEmail: email })
        });

        if (res.ok) {
            const user = await res.json();
            localStorage.setItem('vax_userId', user.id);
            window.location.href = 'edit.html';
        } else {
            alert('Error registering');
        }
    } catch (err) {
        console.error(err);
        alert('Server error');
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const name = document.getElementById('login-name').value;
    const dob = document.getElementById('login-dob').value; // YYYY-MM-DD

    try {
        const res = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ childName: name, dob })
        });

        if (res.ok) {
            const user = await res.json();
            localStorage.setItem('vax_userId', user.id);
            window.location.href = 'edit.html';
        } else {
            alert('Child not found. Please check details.');
        }
    } catch (err) {
        alert('Server connection failed');
    }
}

// Dashboard Logic
async function loadDashboard() {
    if (!userId) {
        window.location.href = 'index.html';
        return;
    }

    try {
        // Fetch Data parallely
        const [userRes, configRes] = await Promise.all([
            fetch(`http://localhost:3000/api/user/${userId}`),
            fetch(`http://localhost:3000/api/config`)
        ]);

        if (!userRes.ok) throw new Error('User fetch failed');

        const user = await userRes.json();
        const config = await configRes.json();

        // Update Header
        document.getElementById('child-name-display').textContent = user.childName;

        // Calculate Age in Minutes (Demo)
        const dob = new Date(user.dob);
        const now = new Date();
        const ageMinutes = Math.floor((now - dob) / (1000 * 60));

        document.getElementById('child-age-display').textContent = `Age: ${ageMinutes} demo-minutes`;

        // Render Timeline
        const container = document.getElementById('timeline-container');
        container.innerHTML = '';

        config.schedule.forEach(stage => {
            const isDue = ageMinutes >= stage.minutesFromBirth;
            const isFuture = !isDue;

            // Check status
            const stageStatus = user.vaccineStatus[stage.stage] || {};
            const allDone = stage.vaccines.every(v => stageStatus[v]);

            const div = document.createElement('div');
            div.className = `timeline-item ${allDone ? 'completed' : (isDue ? 'active' : '')}`;

            // List Vaccines
            const vaccinesHtml = stage.vaccines.map(v => {
                const checked = stageStatus[v] ? 'checked' : '';
                return `
                    <div class="vaccine-item">
                        <input type="checkbox" class="vaccine-checkbox" 
                            id="${stage.stage}-${v}" 
                            ${checked}
                            onchange="toggleVaccine('${stage.stage}', '${v}', this.checked)">
                        <label for="${stage.stage}-${v}" class="vaccine-label">${v}</label>
                    </div>
                `;
            }).join('');

            // Time Status Text
            let timeText = '';
            if (isFuture) {
                const dueIn = stage.minutesFromBirth - ageMinutes;
                timeText = `Due in ${dueIn} min`;
            } else {
                timeText = `Due Now / Past`;
            }

            div.innerHTML = `
                <div class="timeline-dot"></div>
                <div class="card-stage glass-card"> <!-- Using same glass card style -->
                    <div class="stage-header">
                        <span class="stage-title">${stage.stage}</span>
                        <span class="stage-time">${timeText}</span>
                    </div>
                    <div class="vaccine-list">
                        ${vaccinesHtml}
                    </div>
                </div>
            `;
            container.appendChild(div);
        });

    } catch (err) {
        console.error(err);
        // alert('Failed to load dashboard data'); // suppress for cleaner UX on reload
    }
}

async function toggleVaccine(stageName, vaccineName, isChecked) {
    if (!userId) return;

    try {
        await fetch(`http://localhost:3000/api/user/${userId}/update`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                stageName,
                vaccineName,
                completed: isChecked
            })
        });
        // Optional: Reload logic to update "Completed" styles or just toggle class locally
        // ideally we re-evaluate the parent state, but simple API call is fine.
    } catch (e) {
        console.error(e);
        alert('Failed to save status');
    }
}

// Auto-refresh for demo purposes to show age updating?
if (window.location.pathname.includes('edit.html')) {
    setInterval(() => {
        // Simple age update or full reload? Full reload might disrupt checkboxes. 
        // Let's just update the age text if possible, but simplest is full reload or do nothing.
        // User didn't request live timer, just stable output.
    }, 60000);
}
