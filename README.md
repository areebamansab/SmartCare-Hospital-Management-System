🏥 SmartCare Hospital Management System
SmartCare is a web-based Hospital Management System developed using the MERN Stack. It is designed to simplify hospital operations by providing separate portals for Patients, Doctors, and Administrators.
The system helps manage appointments, doctor availability, patient records, departments, queue tokens, and other hospital-related activities through a user-friendly interface.
✨ Feature
👤 Patient Portal
- Patient Registration and Login
- Patient Dashboard
- Find Doctors
- Book Appointments
- View and Manage Appointments
- Queue Token Management
- Patient Profile Management

👨‍⚕️ Doctor Portal
- Doctor Login
- Doctor Dashboard
- Manage Appointments
- Manage Availability
- Doctor Profile Management

🛡️ Admin Portal
- Admin Dashboard
- Manage Doctors
- Manage Patients
- Manage Appointments
- Manage Departments
- Hospital Settings

🌟 Additional Features
- JWT-based Authentication
- Role-based Authorization
- Availability Chatbot
- Search Functionality
- Notification System
- PDF-related functionality
- Review Management

🛠️ Technologies Used
Technology| Purpose
MongoDB| Database
Express.js| Backend Framework
React.js| Frontend Library
Node.js| Backend Runtime
Mongoose| MongoDB Object Data Modeling
JWT| Authentication
CSS| Styling
Vite| Frontend Build Tool
Vercel| Deployment

📁 Project Structure
SmartCare-Hospital-Management-System/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── doctor/
│   │   │   ├── patient/
│   │   │   └── public/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── backend/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── server.js
    ├── seedAdmin.js
    └── package.json

⚙️ Installation and Setup
1. Clone the Repository
git clone YOUR_GITHUB_REPOSITORY_URL
2. Navigate to the Project
cd SmartCare-Hospital-Management-System
3. Setup Frontend
cd frontend
npm install
npm run dev
4. Setup Backend
Open another terminal:
cd backend
npm install
npm start
If your backend uses a different start script, use the script defined in its "package.json".

🔐 Environment Variables
Create a ".env" file inside the backend folder and configure the required environment variables:
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
FRONTEND_URL=your_frontend_url
Use your own environment values. Never upload passwords, secret keys, or database credentials to GitHub.

🔄 Application Architecture
The application follows a structured MERN architecture:
- Frontend: React components, pages, contexts, and API services.
- Backend: Express routes, controllers, and middleware.
- Database: MongoDB with Mongoose models and schemas.
- Authentication: JWT-based authentication and role-based authorization.

🚀 Deployment
The project frontend and backend are deployed using Vercel, with MongoDB Atlas used for cloud database hosting.
👥 User Roles
1. Patient
2. Doctor
3. Admin
Each role has access to its respective dashboard and functionality.
🎯 Project Objective
The main objective of SmartCare is to provide a centralized digital platform for managing hospital operations, improving appointment management, and making healthcare services more organized and accessible.
---
SmartCare Hospital Management System
Developed as a MERN Stack Semester Project.
