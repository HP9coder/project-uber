# 📸 Face Recognition Attendance System

Ek full-stack Face Recognition based Attendance System — React (frontend) + Node.js/Express (backend) + MongoDB (database) + face-api.js (browser-based face recognition).

## ✨ Features
- 👤 Student Registration (Name, Roll No, Class, Live Photo Capture via webcam)
- 📸 Face Recognition based Attendance (live webcam matching)
- ✅ Automatic Attendance Marking (duplicate-safe: one entry per student per day)
- 📅 Date-wise Attendance Records
- 📊 Daily & Monthly Attendance Reports
- 👨‍💼 Admin Dashboard with stats
- 🔍 Student Search
- 📥 Excel Export of attendance reports
- 🔐 JWT-based Admin Authentication

## 🛠 Tech Stack
- **Frontend:** React.js, React Router, face-api.js, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Face Recognition:** face-api.js (TinyFaceDetector + FaceLandmark68 + FaceRecognitionNet) — runs entirely in the browser
- **Auth:** JWT (jsonwebtoken + bcryptjs)
- **Export:** ExcelJS

---

## 📁 Project Structure
```
face-attendance-system/
├── backend/
│   ├── config/db.js
│   ├── models/ (Admin, Student, Attendance)
│   ├── middleware/auth.js
│   ├── routes/ (authRoutes, studentRoutes, attendanceRoutes)
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/
    │   ├── index.html
    │   └── models/   <-- face-api.js model files go here (see step 3 below)
    ├── src/
    │   ├── pages/ (Login, Dashboard, StudentRegistration, MarkAttendance, StudentList, AttendanceReport)
    │   ├── components/ (Navbar, ProtectedRoute)
    │   ├── context/AuthContext.js
    │   ├── utils/ (api.js, faceLoader.js)
    │   ├── App.js, App.css, index.js
    └── package.json
```

---

## 🚀 Setup Instructions

### 1. MongoDB Setup
Install MongoDB locally OR use MongoDB Atlas (free cloud tier): https://www.mongodb.com/cloud/atlas

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set your MONGO_URI + JWT_SECRET
npm run dev
```
Backend chalega: `http://localhost:5000`

### 3. Download face-api.js Models (IMPORTANT ⚠️)
face-api.js ke models browser mein load hote hain, isliye inhe `frontend/public/models/` folder mein download karna zaroori hai.

Models yahan se download karein (official repo):
https://github.com/justadudewhohacks/face-api.js/tree/master/weights

Ye files `frontend/public/models/` mein daalni hain:
- `tiny_face_detector_model-weights_manifest.json` + `tiny_face_detector_model-shard1`
- `face_landmark_68_model-weights_manifest.json` + `face_landmark_68_model-shard1`
- `face_recognition_model-weights_manifest.json` + `face_recognition_model-shard1` + `face_recognition_model-shard2`

Ya terminal se seedha download kar sakte hain:
```bash
cd frontend/public
mkdir models && cd models
BASE=https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights
curl -O $BASE/tiny_face_detector_model-weights_manifest.json
curl -O $BASE/tiny_face_detector_model-shard1
curl -O $BASE/face_landmark_68_model-weights_manifest.json
curl -O $BASE/face_landmark_68_model-shard1
curl -O $BASE/face_recognition_model-weights_manifest.json
curl -O $BASE/face_recognition_model-shard1
curl -O $BASE/face_recognition_model-shard2
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend chalega: `http://localhost:3000`

### 5. First Time Use
1. Browser mein `http://localhost:3000` kholein → "First time? Create admin account" pe click karke admin banayein.
2. Login karein.
3. **Register Student** page pe jaake webcam se student ka face capture karein aur details bharke register karein. (Kam se kam 5-10 students register karein achhe results ke liye.)
4. **Mark Attendance** page pe jaake camera on karein — jaise hi koi registered student camera ke saamne aayega, uski attendance automatically mark ho jayegi.
5. **Reports** page se daily/monthly attendance dekh sakte hain aur Excel export kar sakte hain.

---

## ⚙️ Notes
- Face matching threshold `0.5` rakha gaya hai (`frontend/src/utils/faceLoader.js` mein `buildFaceMatcher`) — agar galat matches aa rahe hain to isse chhota karein (jaise 0.4) for stricter matching.
- Photo aur face descriptor MongoDB mein store hote hain — descriptor ek 128-length number array hota hai jo face ki "signature" hoti hai, actual image compare nahi hoti.
- Production mein deploy karte waqt HTTPS use karein (camera access HTTPS pe hi properly kaam karta hai, localhost exception hai).
- Agar zyada accuracy chahiye (large scale / classroom lighting variations), Python backend (OpenCV + `face_recognition` library, dlib-based) better perform karega — ye version browser-based hone ki wajah se lightweight aur easy-to-deploy hai.

---

## 🔮 Future Enhancements (optional)
- PDF export (jsPDF/pdfkit)
- Multi-camera / RTSP CCTV integration
- Liveness detection (anti-spoofing) taaki photo dikhake attendance na mark ho sake
- Email/SMS notification to parents on absence
