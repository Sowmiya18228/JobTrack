# JobTrack – Smart Job Application Tracker

A full-stack web application that helps job seekers organize, track, and manage their job applications in one place.

JobTrack provides a personalized dashboard where users can manage their applications, monitor interview progress, and track their job search journey. Each user has a private account, ensuring their application data remains separate from other users.

## 🚀 Live Demo

**Live Application:** [https://job-track-lemon.vercel.app/]

**GitHub Repository:** https://github.com/Sowmiya18228/JobTrack

## ✨ Features

### 🔐 Authentication & Security
- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected application routes
- User-specific application data
- Secure HTTP-only cookie-based authentication

### 📊 Dashboard
- Personalized dashboard for each user
- Overview of job application activities
- Track application statistics
- Monitor job search progress

### 💼 Application Management
- Add new job applications
- View all saved applications
- Edit application details
- Update application statuses
- Delete applications
- Organize job application information

### 📅 Interview Tracking
- Manage interview-related information
- Track interview progress
- Keep important interview details organized

### 📈 Analytics
- Visualize job application progress
- Analyze application statuses
- Monitor job search activities

### ⚙️ User Experience
- Responsive user interface
- Dark mode support
- Modern dashboard design
- Easy-to-use navigation

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Icons | Lucide React |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## 🏗️ Project Architecture

```text
JobTrack/
│
├── src/
│   ├── components/
│   ├── App.jsx
│   └── index.css
│
├── middleware/
│   └── auth.cjs
│
├── models/
│   ├── Application.cjs
│   └── User.cjs
│
├── routes/
│   ├── auth.cjs
│   └── applications.cjs
│
├── scripts/
│   └── migrate-legacy-applications.cjs
│
├── server.cjs
├── package.json
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

Follow these steps to run JobTrack locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Sowmiya18228/JobTrack.git
```

### 2. Navigate to the Project Folder

```bash
cd JobTrack
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Add the following variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:5173
```

Replace the placeholder values with your own configuration.

**Important:** Never share your `.env` file or upload it to GitHub.

### 5. Start the Backend Server

```bash
npm run server
```

The backend API will run on:

```text
http://localhost:5000
```

### 6. Start the Frontend

Open another terminal and run:

```bash
npm run dev
```

Open the local application in your browser:

```text
http://localhost:5173
```

## 🔒 Data Privacy

JobTrack is designed as a multi-user application.

- Each user has an individual account.
- Passwords are hashed before storage.
- Authentication is handled using JWT.
- Protected backend routes verify user authentication.
- Application records are associated with their respective user IDs.
- Users can access and manage only their own applications.

## ☁️ Deployment

JobTrack is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

The application uses environment variables to manage deployment configuration and sensitive credentials.

## 🎯 Project Objective

The main objective of JobTrack is to simplify the job search process by providing a centralized platform for managing job applications and tracking career opportunities.

Instead of maintaining application details manually, users can organize their job search activities through a single dashboard.

## 🔮 Future Enhancements

- Job portal integration
- Automated job application reminders
- Resume management
- Email notifications
- Advanced job search analytics
- AI-powered job recommendations

## 👩‍💻 Developer

**Sowmiya N**

B.Tech – Artificial Intelligence and Data Science
