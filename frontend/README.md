# 🎨 VaxTrack Frontend

> Crafted by Us

The beautiful, user-facing interface of VaxTrack. We focused on creating a warm, welcoming, and intuitive experience for parents.

## 💅 Design Philosophy

We chose **"Glassmorphism"** as our core aesthetic to communicate transparency and modernity.
- **Translucent Cards**: Background blur effects (`backdrop-filter: blur(20px)`) create a sense of depth.
- **Soft Gradients**: Pastel blues and pinks (`#e0f2fe` to `#fce7f3`) evoke a calming, medical/health-associated vibe.
- **Responsive Layout**: A split-screen design that works perfectly on desktops and adapts gracefully to mobile screens.

## 💻 Tech Stack

- **HTML5**: Used for semantic structuring (Headers, Main, Sections).
- **CSS3**:
    - **Variables (`:root`)**: For consistent theming (colors, spacing, shadows).
    - **Flexbox & Grid**: For robust layout management.
    - **Animations**: Subtle fade-ins and transitions to make the app feel "alive".
- **JavaScript**:
    - **Fetch API**: For communicating with the backend APIs.
    - **Dynamic DOM**: Automatically rendering the timeline based on JSON data from the server.

## 🧩 Key Components

### 1. Landing Page (`index.html`)
Features a tabbed interface for comfortable switching between "New User Registration" and "Login".
- **Unique Feature**: The 'Date' input automatically defaults to "Today" to streamline the demo process.

### 2. Dashboard (`edit.html`)
A visual timeline of the child's vaccination journey.
- **Status Indicators**:
    - **Blue Dot**: Taking place now / Due soon.
    - **Green Dot**: Completed.
    - **Grey Dot**: Future.
- **Interactive Checklist**: Parents can tick off vaccines as they are administered, which instantly updates the backend.

## 📱 Responsiveness

The application is built Mobile-First in mind but optimized for Desktop presentations. The CSS media queries ensure that the complex "Split Layout" collapses into a single column on smaller devices for readability.
