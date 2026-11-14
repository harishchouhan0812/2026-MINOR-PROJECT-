# Quick Start Guide - STUDENT OS 🚀

Get up and running in 2 minutes!

## Step 1: Start Backend (Terminal 1)

```bash
cd backend
python -m uvicorn app.main:app --reload --port 8001
```

✅ Backend running at: http://localhost:8001

## Step 2: Start Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

✅ Frontend running at: http://localhost:5173

## Step 3: Login

Open http://localhost:5173 in your browser

**Demo Account:**
- Email: `aarav.mehta@studentos.demo`
- Password: `Student@123`

## Step 4: Explore! 🎉

### Try These First:

1. **Growth Page** (⭐ NEW!)
   - Click "Log Activity" button (top-right)
   - Select activity type
   - Add description and duration
   - Watch the celebration! 🎉

2. **Dark Mode Toggle**
   - Click moon/sun icon (top-right)
   - See everything beautifully styled

3. **AI Mentor**
   - Ask about your career goals
   - Get personalized advice
   - (Add API key in backend/.env if not set)

4. **Profile**
   - Select your career path
   - Watch AI Mentor personalize to your goals

5. **Check Your Progress**
   - See streak counter
   - View achievement badges
   - Track weekly/monthly activity

## What to Look For ✨

### In Growth Page:
- ✅ Today's activity card (shows 0 if nothing logged)
- ✅ "Log Activity" button
- ✅ Motivational banner (if no activity today)
- ✅ 6 achievement badges with progress
- ✅ Calendar heatmap (GitHub-style)
- ✅ Weekly stats and monthly stats
- ✅ Perfect dark mode visibility

### Celebration Triggers:
- 🎉 Log first activity
- 🔥 Build a 7-day streak
- 🏆 Hit 30-day streak (Legend status!)

### Try Dark Mode:
- Switch between light/dark
- Check calendar visibility
- All text readable
- Beautiful gradients

## Troubleshooting

### Backend won't start?
```bash
cd backend
pip install -r requirements.txt
```

### Frontend won't start?
```bash
cd frontend
npm install
```

### AI Mentor not working?
Add to `backend/.env`:
```
LLM_API_KEY=your-api-key-here
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4
```

### Database needs reset?
```bash
cd backend
python app/cli.py bootstrap
```

## Key Files to Know

- `backend/app/api/growth.py` - Activity logging endpoint
- `frontend/src/pages/GrowthNew.jsx` - Enhanced Growth page
- `frontend/src/context/ThemeContext.jsx` - Dark mode logic
- `backend/.env` - Configuration (API keys)

## Features Checklist ✅

Try each feature:
- [ ] Log an activity in Growth page
- [ ] Toggle dark/light mode
- [ ] Select career path in Profile
- [ ] Chat with AI Mentor
- [ ] Check your ranking (coming to Dashboard)
- [ ] View achievement badges
- [ ] Build a streak!

## Demo Accounts

All passwords: `Student@123`

- `aarav.mehta@studentos.demo` (High performer)
- `priya.sharma@studentos.demo` 
- `rahul.kumar@studentos.demo`
- `admin@studentos.demo` (Admin account)

## Next Steps

1. **Customize**: Edit colors in `tailwind.config.js`
2. **Add Data**: Use the activity logger to build your history
3. **Integrate**: Add RankingCard to Dashboard
4. **Extend**: Add more activity types or badges

## Need Help?

Check these docs:
- `WHATS_WORKING_NOW.md` - Complete feature list
- `GROWTH_ENHANCEMENTS.md` - Growth page details
- `FEATURES_COMPLETED.md` - All completed features
- `IMPLEMENTATION_STATUS.md` - Technical details

## Have Fun! 🎉

This is a premium Gen Z experience. Explore, log activities, build streaks, and watch your progress grow!

---

**Questions?** All features are documented in the repo.
**Issues?** Check the console for error messages.
**Ideas?** The codebase is clean and ready to extend!
