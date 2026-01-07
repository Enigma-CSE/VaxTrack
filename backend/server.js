require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const vaccineConfig = require('./vaccines');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// --- Database Logic ---
const DB_FILE = path.join(__dirname, 'users.json');

function getUsers() {
    if (!fs.existsSync(DB_FILE)) return [];
    try {
        return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch (e) {
        return [];
    }
}

function saveUsers(users) {
    fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
}

// --- Email Logic ---
// Debug: Check if env vars are loaded (print masked)
const userEmail = process.env.EMAIL_USER || "";
console.log("Email Config:", userEmail ? `${userEmail.substring(0, 3)}***@***` : "MISSING");

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // Use SSL
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function sendReminder(to, childName, vaccines, stageName) {
    const text = `
    Reminder for ${childName}'s Vaccinations!
    
    The following vaccines for the "${stageName}" stage are due:
    
    ${vaccines.join('\n- ')}
    
    Please ensure you update the status in the app once administered.
    `;

    try {
        await transporter.sendMail({
            from: '"Vaccine Reminder" <your-email@gmail.com>',
            to: to,
            subject: `Vaccine Reminder: ${childName} - ${stageName}`,
            text: text
        });
        console.log(`Email sent to ${to} for ${childName}`);
        return true;
    } catch (error) {
        if (error.code === 'EAUTH') {
            console.log(`[Email Failed] Authentication rejected. Check .env credentials.`);
        } else {
            console.error("[Email Failed] Error sending email:", error.message);
        }
        return false;
    }
}

// --- Routes ---

// Register
app.post('/api/register', (req, res) => {
    const { childName, dob, parentEmail } = req.body; // dob here is "YYYY-MM-DDTHH:mm:ss"
    if (!childName || !dob || !parentEmail) return res.status(400).send("Missing fields");

    const users = getUsers();
    const dobDatePart = dob.split('T')[0];

    // Check for duplicate (same Name + same Date of Birth)
    const existingUser = users.find(u => u.childName === childName && u.dob.startsWith(dobDatePart));

    if (existingUser) {
        console.log(`User ${childName} already exists, logging in instead.`);
        return res.json(existingUser);
    }

    const newUser = {
        id: Date.now().toString(),
        childName,
        dob,
        parentEmail,
        demoStartTime: Date.now(), // CRITICAL: Start the "Age" timer from RIGHT NOW for the demo
        vaccineStatus: {},
        lastReminders: {},
        currentAgeMinutes: 0 // For user visibility in JSON
    };

    users.push(newUser);
    saveUsers(users);
    res.json(newUser);
});

// Login (Find User)
app.post('/api/login', (req, res) => {
    const { childName, dob } = req.body;
    const users = getUsers();
    const user = users.find(u => u.childName === childName && u.dob.startsWith(dob));

    if (user) res.json(user);
    else res.status(404).send("Child not found");
});

// Get User
app.get('/api/user/:id', (req, res) => {
    const users = getUsers();
    const user = users.find(u => u.id === req.params.id);
    if (user) res.json(user);
    else res.status(404).send("User not found");
});

// Update Vaccine Status
app.post('/api/user/:id/update', (req, res) => {
    const { stageName, vaccineName, completed } = req.body;
    const users = getUsers();
    const user = users.find(u => u.id === req.params.id);

    if (!user) return res.status(404).send("User not found");

    if (!user.vaccineStatus[stageName]) {
        user.vaccineStatus[stageName] = {};
    }
    user.vaccineStatus[stageName][vaccineName] = completed;

    saveUsers(users);
    res.json(user);
});

// Get Configuration
app.get('/api/config', (req, res) => {
    res.json(vaccineConfig);
});

// --- Scheduler ---
setInterval(() => {
    const users = getUsers();
    const now = Date.now();
    let updated = false;

    users.forEach(user => {
        // Use demoStartTime if available to ensure the demo always starts at 0 minutes
        const startTime = user.demoStartTime || new Date(user.dob).getTime();
        const minutesSinceBirth = (now - startTime) / (1000 * 60);

        // Update the JSON with readable minutes for the user to see
        if (user.currentAgeMinutes !== Math.floor(minutesSinceBirth)) {
            user.currentAgeMinutes = Math.floor(minutesSinceBirth);
            updated = true;
        }

        vaccineConfig.schedule.forEach(stage => {
            // Check if stage is due
            if (minutesSinceBirth >= stage.minutesFromBirth) {
                // Check if all vaccines in this stage are taken
                const stageStatus = user.vaccineStatus[stage.stage] || {};
                const missingVaccines = stage.vaccines.filter(vName => !stageStatus[vName]);

                if (missingVaccines.length > 0) {
                    // Needs reminder
                    const lastReminded = user.lastReminders[stage.stage] || 0;
                    const diffMinutes = (now - lastReminded) / (1000 * 60);

                    if (diffMinutes >= vaccineConfig.retryIntervalMinutes) {
                        // Send Email
                        console.log(`Triggering reminder for ${user.childName} at stage ${stage.stage} (Age: ${minutesSinceBirth.toFixed(1)}m)`);

                        sendReminder(user.parentEmail, user.childName, missingVaccines, stage.stage);

                        user.lastReminders[stage.stage] = now;
                        updated = true;
                    }
                }
            }
        });
    });

    if (updated) saveUsers(users);

}, 10000); // Check every 10 seconds for demo responsiveness

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
