# 🎓 STUDENT OS - AI-Powered Academic Intelligence Platform

A modern, Gen Z-focused academic performance tracking and improvement platform with AI mentorship, gamification, and real-time insights.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.11+-blue.svg)
![React](https://img.shields.io/badge/react-18+-blue.svg)

## ✨ Features

### 🎯 Core Features
- **📊 Real-time Dashboard** - Academic performance overview with interactive charts
- **🤖 AI Mentor** - Personalized career-focused guidance with LLM integration
- **📈 Growth Tracking** - GitHub-style activity heatmap with manual logging
- **🏆 Class Ranking** - Anonymous leaderboard with privacy controls (mask/unmask)
- **🎖️ Achievement System** - 6 colorful 3D badges with progress tracking
- **🎯 Goal Management** - Set, track, and complete learning goals
- **🔍 Diagnostics** - Skill assessments and gap analysis
- **💡 Insights Engine** - Automated pattern detection and recommendations

### 🎨 Premium UI/UX
- **3D Visual Effects** - Gradients, shadows, glows, and animations
- **Dark/Light Mode** - Beautiful themes with smooth transitions
- **Responsive Design** - Mobile-friendly across all devices
- **Smooth Animations** - Framer Motion powered interactions
- **Vibrant Colors** - Each feature has unique, eye-catching colors

### 🎮 Gamification
- **Points System** - Earn points for activities and goals (10pts per activity, 100pts per goal)
- **Leveling System** - Progress through levels (1 level per 100 points)
- **Streak Tracking** - Build consistency with daily streaks
- **Achievement Badges** - 6 unique badges with 3D designs
- **Anonymous Ranking** - Compete with classmates privately

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/harishchouhan0812/Student-os.git
cd Student-os
```

2. **Setup Backend**
```bash
cd backend
pip install -r requirements.txt
python -m app.cli import-csv  # Load demo data
```

3. **Setup Frontend**
```bash
cd frontend
npm install
```

4. **Configure Environment**
```bash
cd backend
cp .env.example .env
# Edit .env with your settings (optional: add LLM_API_KEY for AI Mentor)
```

### Running the Application

**Terminal 1 - Backend:**
```bash
cd backend
python -m uvicorn app.main:app --reload --port 8001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Access the app:** http://localhost:5173

## 🔐 Demo Credentials

### Student Account
- **Email:** `aarav.mehta@studentos.demo`
- **Password:** `Student@123`

### Faculty Account
- **Email:** `faculty.ananya@studentos.demo`
- **Password:** `Faculty@123`

### Admin Account
- **Email:** `admin.college@studentos.demo`
- **Password:** `College@123`

## 📱 Key Pages

### Dashboard
- Academic performance overview
- **Class ranking card** with mask/unmask toggle
- Performance trends and insights
- Subject-wise breakdowns

### Growth Page
- **Activity logging** - Manually log study sessions, practice, etc.
- GitHub-style contribution calendar
- **6 Achievement badges** with 3D designs
- Streak tracking and celebrations
- Weekly/monthly statistics

### AI Mentor
- Career-personalized advice
- Focuses on relevant subjects only
- Context-aware responses
- Chat history

### Profile
- Career path selection
- Personal information
- Goal preferences

## 🎨 Design Highlights

### Ranking Card (Dashboard)
- **Color-coded by performance:**
  - 🟢 Emerald: Top 10% (90-100th percentile)
  - 🔵 Blue: Top 25% (75-90th percentile)
  - 🟡 Amber: Top 50% (50-75th percentile)
  - ⚪ Slate: Below 50%
- 3D icon changes by rank (Crown #1, Trophy top 3, Medal top 10)
- Performance breakdown shows where you lack
- Eye/EyeOff toggle for privacy

### Achievement Badges (Growth)
1. 🔥 **Week Warrior** (Rose) - 7-day streak
2. 🎯 **Goal Achiever** (Emerald) - First goal completed
3. 📊 **Active Learner** (Blue) - 30 days of activity
4. ✓ **Goal Master** (Purple) - 5 goals completed
5. ⚡ **Consistency Champion** (Amber) - 30-day streak
6. 👑 **Elite Performer** (Teal) - 50+ active days

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database operations
- **SQLite** - Database (easily upgradeable to PostgreSQL)
- **Pydantic** - Data validation
- **httpx** - HTTP client for LLM API calls

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Animation library
- **Recharts** - Chart library
- **Lucide React** - Icon library

## 📊 Points System

### Earning Points
- **10 points** per activity logged
- **100 points** per goal completed
- **25 points** per active goal
- **200 bonus** at 30 activities
- **300 bonus** at 60 activities

### Level Progression
- Level = Total Points ÷ 100
- Example: 450 points = Level 4

## 🤖 AI Mentor Setup (Optional)

To enable AI-powered mentorship:

1. Get an API key from:
   - OpenAI (https://platform.openai.com)
   - Groq (https://console.groq.com) - Free & Fast
   - Together AI (https://api.together.xyz)
   - Or run locally with Ollama

2. Edit `backend/.env`:
```env
LLM_API_KEY=your-api-key-here
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

3. Restart backend server

**Note:** The app works perfectly without AI - it just shows setup instructions in the Mentor page.

## 📁 Project Structure

```
student-os/
├── backend/
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   ├── core/         # Config, security, dependencies
│   │   ├── models/       # Database models
│   │   ├── services/     # Business logic
│   │   └── ai/           # AI mentor provider
│   ├── tests/            # Backend tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/        # Page components
│   │   ├── components/   # Reusable components
│   │   ├── context/      # React context (Auth, Theme)
│   │   └── services/     # API client
│   └── package.json
└── dataset/              # Demo data CSV files
```

## 🧪 Testing

### Test Activity Logging
1. Go to Growth page
2. Click "Log Activity"
3. Select type, enter duration and description
4. Submit - calendar updates immediately
5. Go to Dashboard - points increased by +10

### Test Ranking System
1. Note current rank and points
2. Log multiple activities
3. Return to Dashboard
4. Points and rank updated

### Test Badges
1. Log activities for 7 consecutive days
2. "Week Warrior" badge earned
3. Progress bars update for other badges

## 🎯 Key Features Explained

### Activity Logging
- 6 activity types: Study, Practice, Revision, Project, Reading, Break
- Each activity = +10 points toward ranking
- Saves to database (real, not demo)
- Updates calendar in real-time
- Triggers celebrations at milestones

### Class Ranking
- Anonymous leaderboard by department
- Calculated in real-time (no caching)
- Privacy toggle (mask/unmask your rank)
- Performance breakdown shows:
  - Your activities vs class average
  - Your goals vs class average
  - Specific improvement suggestions

### Career-Focused AI
- Personalizes advice to your career path
- Ignores irrelevant subjects
- Example: "Government Jobs" path focuses on GK, Reasoning, English
- Uses actual performance data (no invented marks)

## 🌙 Dark Mode

Toggle between light and dark themes:
- Click moon/sun icon (top-right)
- Preference saved to localStorage
- All pages styled for both modes
- Smooth transitions

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt
- CORS protection
- SQL injection prevention (SQLAlchemy ORM)
- Environment variable configuration

## 📈 Future Enhancements

- [ ] Real-time notifications
- [ ] Export reports (PDF)
- [ ] Calendar integration (Google Calendar)
- [ ] Social features (share streaks)
- [ ] Exam countdown timers
- [ ] Study group formation
- [ ] Resource recommendations
- [ ] Mobile app (React Native)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by GitHub's contribution graph
- Designed for Gen Z students
- Focus on evidence-based insights

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Contact: harishchouhan0812@gmail.com

## 🎉 Features Showcase

### Dashboard
![Dashboard with ranking card, charts, and insights]

### Growth Page
![Activity calendar with badges and streak counter]

### AI Mentor
![Chat interface with career-focused guidance]

### Dark Mode
![Beautiful dark theme across all pages]

---

**Made with ❤️ for students who want to excel**

**Start your journey:** http://localhost:5173
