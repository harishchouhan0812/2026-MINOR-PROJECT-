# 🔑 All Login Credentials

## 👨‍🎓 Student Accounts

### Primary Demo Account
- **Email**: `aarav.mehta@studentos.demo`
- **Password**: `Student@123`
- **Role**: Student
- **Profile**: High performer with activity history

### Additional Student Accounts
All student accounts use the same password: `Student@123`

- `priya.sharma@studentos.demo` - Student
- `rahul.kumar@studentos.demo` - Student
- `ananya.patel@studentos.demo` - Student
- `arjun.singh@studentos.demo` - Student

**Note**: There are 100 students in the demo dataset. All use password `Student@123`

---

## 👨‍🏫 Faculty/Teacher Account

### Faculty Login
- **Email**: `faculty.ananya@studentos.demo`
- **Password**: ` `
- **Role**: Faculty
- **Name**: Ananya Desai
- **Access**: Teacher dashboard, student performance views

---

## 👔 Administrator Accounts

### College Administrator
- **Email**: `admin.college@studentos.demo`
- **Password**: `College@123`
- **Role**: College Admin
- **Name**: College Administrator
- **Access**: Institution-wide analytics and management

### System Administrator
- **Email**: `admin.system@studentos.demo`
- **Password**: `System@123`
- **Role**: System Admin
- **Name**: System Administrator
- **Access**: Full system access, all colleges

---

## 🎯 Quick Reference

| Role | Email | Password | Dashboard |
|------|-------|----------|-----------|
| **Student** | `aarav.mehta@studentos.demo` | `Student@123` | `/app/dashboard` |
| **Faculty** | `faculty.ananya@studentos.demo` | `Faculty@123` | `/app/institution` |
| **College Admin** | `admin.college@studentos.demo` | `College@123` | `/app/institution` |
| **System Admin** | `admin.system@studentos.demo` | `System@123` | `/app/institution` |

---

## 🌐 Login URL

**http://localhost:5173**

---

## 📱 What Each Role Can See

### 👨‍🎓 Students
- Personal dashboard with performance overview
- Growth page with activity logging and badges
- Goals and progress tracking
- AI Mentor for personalized advice
- Diagnostics and skill assessments
- Insights based on their performance
- Career path selection
- Anonymous class ranking

### 👨‍🏫 Faculty
- Institution/department overview
- Student performance analytics
- Subject-wise statistics
- Attendance summaries
- Assessment results
- Department insights
- Class rankings and distributions

### 👔 Administrators
- All faculty features PLUS:
- Multi-department views
- College-wide analytics
- System configuration (System Admin only)
- User management capabilities
- Enrollment statistics
- Institution-level reporting

---

## 🔒 Password Rules

All demo passwords follow this pattern:
- **Students**: `Student@123`
- **Faculty**: `Faculty@123`
- **College Admin**: `College@123`
- **System Admin**: `System@123`

**Format**: `Role@123` (capital first letter)

---

## 🧪 Testing Different Views

### Test Student Experience:
1. Login with: `aarav.mehta@studentos.demo` / `Student@123`
2. Explore: Dashboard → Growth → Goals → AI Mentor
3. Try: Logging activities, toggling dark mode, setting career path

### Test Faculty View:
1. Login with: `faculty.ananya@studentos.demo` / `Faculty@123`
2. Navigate to Institution dashboard
3. View: Department analytics, student performance, assessments

### Test Admin View:
1. Login with: `admin.college@studentos.demo` / `College@123`
2. Access: Full institution analytics
3. View: All departments, enrollment stats, system-wide insights

---

## 🔄 Switching Accounts

To switch accounts:
1. Click profile icon or "Sign out" button
2. You'll be redirected to login page
3. Enter new credentials

**OR**

Clear localStorage and refresh:
```javascript
// In browser console (F12)
localStorage.clear();
location.reload();
```

---

## 🎓 Demo Data

The system includes:
- **100 students** across multiple departments
- **30+ subjects** with topics
- **400+ learning activities** logged
- **200+ goals** created by students
- **Assessment results** and diagnostic data
- **15 career paths** to choose from
- **Multiple departments**: CSE, IT, etc.

---

## 🚨 If Login Fails

### Clear Browser Data:
```javascript
// Press F12, then run:
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### Or Use Incognito Mode:
- Chrome: `Ctrl + Shift + N`
- Firefox: `Ctrl + Shift + P`
- Edge: `Ctrl + Shift + N`

### Check Backend:
- Backend should be running on port 8001
- Check: http://localhost:8001/docs

---

## 📊 What to Explore

### As Student:
1. ✅ **Growth Page** - Log activities, earn badges
2. ✅ **AI Mentor** - Ask questions (shows setup message without API key)
3. ✅ **Profile** - Set career path
4. ✅ **Dark Mode** - Toggle theme
5. ✅ **Goals** - Create and track goals

### As Faculty:
1. ✅ **Institution Dashboard** - Department overview
2. ✅ **Student Performance** - View class analytics
3. ✅ **Subject Statistics** - Topic-wise breakdown
4. ✅ **Attendance & Assessments** - Track student engagement

### As Admin:
1. ✅ **College Analytics** - Institution-wide insights
2. ✅ **Department Comparison** - Cross-department stats
3. ✅ **Enrollment Reports** - Student demographics
4. ✅ **System Overview** - Complete picture

---

## 💡 Pro Tips

### For Testing:
- Use **student account** to see all new features (Growth, AI Mentor, etc.)
- Use **faculty account** to see teacher perspective
- Switch between accounts to see different dashboards

### For Demo:
- Start with student view (most impressive features)
- Show activity logging and celebrations
- Toggle dark mode
- Then show faculty/admin view for analytics

### For Development:
- Student accounts have the most interactive features
- Faculty/admin views are more analytics-focused
- All accounts share the same backend data

---

## 🔐 Security Note

**These are DEMO credentials for local development only!**

In production:
- Change all passwords
- Use strong password policies
- Enable 2FA
- Implement proper access controls
- Use environment variables for secrets

---

## ✅ Quick Test

**Test student login:**
```
Email: aarav.mehta@studentos.demo
Password: Student@123
Expected: Redirect to /app/dashboard
```

**Test faculty login:**
```
Email: faculty.ananya@studentos.demo
Password: Faculty@123
Expected: Redirect to /app/institution
```

---

**Status**: ✅ All credentials documented and ready to use!
**Servers Running**: Backend (8001) + Frontend (5173)
**Action**: Try logging in as faculty now!
