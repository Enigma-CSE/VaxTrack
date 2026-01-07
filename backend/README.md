# 🔧 VaxTrack Backend

> Architected by Senior Developer

The powerhouse behind the VaxTrack application. This lightweight Node.js server handles data persistence, scheduling logic, and email notifications.

## 🏗 Architecture

The backend follows a **Controller-Service-Repository** hybrid pattern tailored for simplicity and speed:

1.  **API Layer (`server.js`)**: RESTful endpoints for Frontend communication.
2.  **Scheduler Service**: A `setInterval` loop that runs every 10 seconds to simulate time progression and check for due vaccines.
3.  **Notification Service**: Integrated `Nodemailer` transport using secure SMTP (Port 465) to ensure reliable delivery of reminders.
4.  **Data Layer (`users.json`, `vaccines.js`)**:
    - `users.json`: A JSON-based document store acting as the database.
    - `vaccines.js`: Configuration file mapping "Medical Months" to "Demo Minutes".

## ⚙️ Configuration

### Vaccine Schedule
The schedule is defined in `vaccines.js`. It maps a stage (e.g., "6 Weeks") to a minute offset (e.g., `minutesFromBirth: 2`).

```javascript
// Example Config
module.exports = {
  retryIntervalMinutes: 1, // Remind every minute if overdue
  schedule: [
    {
      stage: "6 Weeks",
      minutesFromBirth: 2, // Triggers 2 minutes after registration
      vaccines: ["DTaP", "Hib", "Polio"]
    },
    // ...
  ]
};
```

### Environment Variables
Managed via `.env` for security.
- `EMAIL_USER`: Email address used to send alerts.
- `EMAIL_PASS`: App Password for authentication.

## 🚀 Key Algorithms

- **Demo Time Dilation**:
    - Instead of waiting months, the server calculates `(CurrentTime - RegistrationTime) in Minutes`.
    - This allows for a full lifecycle presentation in under 15 minutes.
- **Smart Duplicate Detection**:
    - Prevents database bloating by detecting if a User + DOB combination already exists, logging them in instead of creating duplicates.

## 📦 Dependencies

- `express`: Web server framework.
- `nodemailer`: Email sending.
- `cors`: Cross-Origin Resource Sharing.
- `dotenv`: Environment variable management.
