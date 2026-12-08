# 🎓 STUDENT OS - Intelligent Student Performance Management System

A comprehensive student analytics platform with real-time performance tracking, risk prediction, and AI-powered insights.

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.12+**
- **Node.js 18+** 
- **npm**

### Installation & Run

```bash
# 1. Clone the repository
git clone https://github.com/harishchouhan0812/Student-os.git
cd Student-os

# 2. Backend Setup
cd backend
pip install -r requirements.txt

# Import 500 demo students
python import_500_students.py

# Start backend server
python -m uvicorn app.main:app --reload --port 8001

# 3. Frontend Setup (new terminal)
cd ../frontend
npm install
npm run dev

# 4. Open in browser
http://localhost:5173
```

**That's it! AI Mentor works automatically with no API keys needed!**

---

## 🤖 AI Mentor Setup (Optional)

The AI Mentor provides personalized study advice. **It works out of the box with no setup required!**

### Default Mode: Built-in Smart Engine ✅
- **NO API key needed**
- **Works offline**
- **FREE forever**
- Uses your actual performance data to provide:
  - 7-day study plans
  - Subject priorities
  - Topic recommendations
  - Performance improvement tips

**Just login and start using it - no configuration needed!**

---

### Optional: Upgrade to Advanced AI (For Students Who Want It)

Students can optionally configure their own API keys in the app for conversational AI:

1. Login as student
2. Go to AI Mentor page
3. Click "Configure API Key" (gear icon)
4. Choose provider:
   - **OpenAI** (ChatGPT) - Best quality, paid
   - **Google Gemini** - Free tier available
   - **Groq** - Free, ultra-fast
   - **Ollama** - Local, offline

5. Enter your API key
6. Test connection
7. Save and start chatting!

**Get Your API Keys (Optional):**
- OpenAI: https://platform.openai.com/api-keys
- Google Gemini: https://aistudio.google.com/app/apikey
- Groq: https://console.groq.com/keys (Free!)
- Ollama (Local): https://ollama.com/download

---

## 🔐 Login Credentials

### Demo Accounts (All Active)

| Role    | Email                              | Password      |
|---------|------------------------------------|---------------|
| Student | `tanvi.jain1@studentos.demo`       | `Student@123` |
| Faculty | `faculty.ananya@studentos.demo`    | `Faculty@123` |
| Admin   | `admin.college@studentos.demo`     | `College@123` |

**Note:** 500 students are pre-loaded. All have password `Student@123`

---

## 📊 Key Features

### For Students
- **📈 Performance Dashboard** - Real-time GPA, ranking, attendance tracking
- **🎯 Goal Management** - Set and track academic goals
- **🏆 Gamification** - Points, badges, levels, leaderboard
- **🤖 AI Mentor** - Personalized study recommendations
- **📚 Learning Activities** - Track study sessions, resources
- **💬 Growth Insights** - Performance trends and analytics

### For Faculty
- **👥 Student Overview** - 500 students with complete data
- **⚠️ Risk Detection** - Automatic at-risk student identification
- **📊 Performance Analytics** - Class-wide statistics
- **🔍 Search & Filter** - By name, semester, performance
- **📈 Trend Analysis** - Student progress tracking

### For Admins
- **👤 User Management** - Delete/suspend accounts
- **📂 Dataset Import** - Bulk student data upload
- **📊 System Analytics** - Platform-wide insights
- **🔐 Access Control** - Role-based permissions

---

## ⚠️ At-Risk Student Calculation

### Current Method (Rule-Based)
Students are flagged as **At-Risk** if:
- **Primary**: Overall percentage < 60%
- **Critical**: Overall percentage < 45%

### Additional Risk Factors
- Poor attendance (< 75%)
- Low activity engagement (< 500 points)
- Bottom 15% of class ranking

### ML-Based Risk Prediction (Available)
We've included ML training scripts that can:
- Train multiple models (Logistic Regression, Random Forest, XGBoost, SVM, Naive Bayes)
- Compare accuracy, precision, recall, F1-score
- Use best model for predictions instead of fixed threshold
- Files: `backend/ml_service/train_models.py` and `backend/ml_service/predict.py`

**To enable ML predictions:**
```bash
cd backend
python -m ml_service.train_models
# This will train models and save the best one
# Then predictions will automatically use ML instead of rule-based
```

---

## 🗂️ Project Structure

```
Student-os/
├── backend/                 # FastAPI Python backend
│   ├── app/
│   │   ├── api/            # API endpoints
│   │   ├── models/         # Database models
│   │   ├── services/       # Business logic
│   │   └── core/           # Auth, security, config
│   ├── ml_service/         # ML prediction system
│   │   ├── train_models.py # Train & compare models
│   │   ├── predict.py      # Load model & predict
│   │   └── models/         # Saved trained models
│   ├── import_500_students.py
│   └── requirements.txt
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── pages/         # All page components
│   │   ├── components/    # Reusable components
│   │   ├── context/       # Auth & state management
│   │   └── App.jsx
│   └── package.json
└── dataset/               # Sample student data (500 students)
```

---

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database
- **SQLite** - Database (can switch to PostgreSQL)
- **Pydantic** - Data validation
- **JWT** - Authentication
- **scikit-learn** - ML models (optional)

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Lucide Icons** - Icon library
- **Recharts** - Data visualization

---

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Student
- `GET /api/students/me` - Get current student profile
- `GET /api/ranking/me` - Get student ranking & points
- `GET /api/dashboard/me` - Student dashboard data
- `POST /api/goals` - Create new goal
- `GET /api/activities` - Get learning activities

### Faculty
- `GET /api/admin/faculty-students` - All students with rankings
- `GET /api/students/{id}` - Specific student details

### Admin
- `POST /api/admin/import` - Import dataset
- `DELETE /api/admin/users/{id}` - Delete user
- `PATCH /api/admin/users/{id}/suspend` - Suspend user

---

## 🎨 Features in Detail

### Performance Calculation
```
Overall Percentage = (Total Marks Obtained / Total Max Marks) × 100

Points System:
- Learning Activity = 10 points
- Completed Goal = 100 points
- Bonus for consistency (30+ activities) = 200 points
- Bonus for consistency (60+ activities) = 300 points

Level = Total Points ÷ 100
```

### Attendance Tracking
```
Attendance % = (Total Attended / Total Conducted) × 100

Aggregated across all subjects for the semester
```

### Ranking Algorithm
1. Sort students by overall_percentage (descending)
2. Assign ranks: #1 = highest performer
3. Tie-breaking: If equal percentage, compare total_points

---

## 🔧 Troubleshooting

### Backend won't start
```bash
# Check Python version
python --version  # Should be 3.12+

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Check port 8001 is free
netstat -ano | findstr :8001
```

### Frontend won't start
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check port 5173 is free
netstat -ano | findstr :5173
```

### Database issues
```bash
# Delete and recreate database
cd backend
rm student_os.db
python import_500_students.py
```

### Login not working
- **Ensure backend is running** on http://127.0.0.1:8001
- **Check credentials** - Use exact emails from table above
- **Clear browser cache** - Logout and clear localStorage
- **Check browser console** - Look for CORS or network errors

---

## 🧪 Testing

### Manual Testing Checklist
- [ ] Student login → Dashboard loads
- [ ] Faculty login → See 500 students
- [ ] Admin login → Can import dataset
- [ ] Student can create goals
- [ ] Student can log activities
- [ ] Faculty can see at-risk students (160 total)
- [ ] Rankings update correctly
- [ ] Search/filter works

### API Testing
```bash
# Test backend health
curl http://127.0.0.1:8001/api/health

# Test login
curl -X POST http://127.0.0.1:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"tanvi.jain1@studentos.demo","password":"Student@123"}'
```

---

## 📈 Future Enhancements

### Planned Features
- [ ] **WhatsApp Integration** - Auto-alerts for attendance/red flags
- [ ] **Student Complaint System** - Direct communication to faculty
- [ ] **Dark Mode Improvements** - Better contrast and visibility
- [ ] **Semester Distribution** - Equal student distribution across Sem 1-8
- [ ] **Email Notifications** - For account actions, grades
- [ ] **Mobile App** - React Native version
- [ ] **Advanced ML** - Deep learning risk prediction
- [ ] **Real-time Collaboration** - Student study groups

---

## 👨‍💻 Development

### Running in Development Mode
```bash
# Backend with auto-reload
cd backend
python -m uvicorn app.main:app --reload --port 8001

# Frontend with hot-reload
cd frontend
npm run dev
```

### Database Migrations
```bash
# Reset database (WARNING: Deletes all data)
cd backend
rm student_os.db
python import_500_students.py
```

---

## 📝 License

This project is for educational purposes.

---

## 🤝 Contributing

This is a demonstration project. For production use:
1. Switch from SQLite to PostgreSQL
2. Add proper user registration with email verification
3. Implement rate limiting
4. Add comprehensive logging
5. Set up monitoring (Sentry, etc.)
6. Add unit and integration tests
7. Implement CI/CD pipeline

---

## 📞 Support

For issues or questions:
- Check the troubleshooting section above
- Review browser console for errors
- Check backend logs for API errors
- Ensure all dependencies are installed

---

## 🎯 Current Status

✅ **Working:**
- Complete authentication system (3 roles)
- 500 student dataset with realistic data
- Faculty dashboard with risk detection
- Student performance tracking
- Gamification system (points, badges, levels)
- Admin user management
- ML prediction system (optional)

⚠️ **Known Issues:**
- Dark mode contrast needs improvement
- Dataset not evenly distributed across semesters
- WhatsApp integration not implemented yet
- Complaint system not implemented yet

---

**Last Updated:** December 2024  
**Version:** 2.0  
**Status:** Production-Ready Demo
