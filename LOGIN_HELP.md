# Login Issue - Troubleshooting Guide 🔍

## Quick Fix: Try These First

### Option 1: Use Pre-filled Credentials
The login form should have these pre-filled:
- **Email**: `aarav.mehta@studentos.demo`
- **Password**: `Student@123`

Just click the **"Continue"** button!

### Option 2: Clear Browser Storage
1. Open browser DevTools (F12)
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Find **Local Storage** → http://localhost:5173
4. Click "Clear All" or delete these keys:
   - `studentos_token`
   - `studentos_user`
5. Refresh the page and try logging in again

### Option 3: Check Backend Logs
When you click "Continue", check the backend terminal for:
```
INFO:     127.0.0.1:XXXXX - "POST /api/auth/login HTTP/1.1" 200 OK
```

If you see `401 Unauthorized` or `500 Internal Server Error`, there's an issue.

## What Error Are You Seeing?

### "Invalid email or password"
This means:
- Email or password is wrong
- Database might need reset

**Solution**: Try resetting the database:
```bash
cd backend
python app/cli.py bootstrap
```

### "Unable to sign in" (generic error)
This means:
- Backend not responding
- CORS issue
- Network error

**Solution**: Check if backend is running and accessible

### Page Just Refreshes
This means:
- Login succeeded but redirect failed
- Check browser console for errors

### Nothing Happens
This means:
- JavaScript error
- Check browser console (F12 → Console tab)

## Detailed Troubleshooting

### Step 1: Check Backend Connection
Open this in your browser: http://localhost:8001/docs

You should see the **API documentation page**. If you don't, the backend isn't running.

### Step 2: Test Login API Directly
Using the API docs at http://localhost:8001/docs:
1. Find **POST /api/auth/login**
2. Click "Try it out"
3. Enter:
   ```json
   {
     "email": "aarav.mehta@studentos.demo",
     "password": "Student@123"
   }
   ```
4. Click "Execute"

If this works, you'll get a token. If not, you'll see the error.

### Step 3: Check Browser Console
1. Press F12 to open DevTools
2. Go to **Console** tab
3. Try logging in
4. Look for red error messages

Common errors:
- `401`: Wrong credentials
- `404`: Backend not found
- `CORS`: Backend not allowing requests
- `Network Error`: Backend not running

### Step 4: Check Network Tab
1. Press F12 to open DevTools
2. Go to **Network** tab
3. Try logging in
4. Look for the POST request to `/api/auth/login`
5. Click it and check:
   - Status code (should be 200)
   - Response (should have access_token)
   - Request payload (should have email/password)

## Reset Database (If Needed)

If you suspect the database is corrupted or passwords don't match:

```bash
cd backend
python app/cli.py bootstrap
```

This will:
- ✅ Recreate all tables
- ✅ Load demo data
- ✅ Create demo accounts with correct passwords

**Warning**: This deletes ALL existing data!

## Demo Accounts Available

After bootstrap, these accounts work:

**Students:**
- `aarav.mehta@studentos.demo` / `Student@123`
- `priya.sharma@studentos.demo` / `Student@123`
- `rahul.kumar@studentos.demo` / `Student@123`

**Admin:**
- `admin@studentos.demo` / `Admin@123`

## Common Issues & Solutions

### Issue: "CORS Error"
**Symptom**: Browser console shows CORS policy error
**Solution**: Backend CORS is misconfigured
```python
# Check backend/app/main.py has:
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Issue: "Network Error"
**Symptom**: Can't connect to backend
**Solution**: 
1. Check backend is running: http://localhost:8001/docs
2. Check vite proxy config points to correct port
3. Restart both servers

### Issue: Redirect to Wrong Page
**Symptom**: Login succeeds but goes to wrong page
**Solution**: Check user role
- Student accounts → `/app/dashboard`
- Admin accounts → `/app/institution`

### Issue: Token Expired
**Symptom**: Was logged in before, now can't access anything
**Solution**: Clear localStorage and login again

## Manual Login Test

If all else fails, test manually:

1. **Clear Storage**:
   ```javascript
   // In browser console (F12)
   localStorage.clear();
   ```

2. **Test API Call**:
   ```javascript
   // In browser console
   fetch('http://localhost:8001/api/auth/login', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({
       email: 'aarav.mehta@studentos.demo',
       password: 'Student@123'
     })
   })
   .then(r => r.json())
   .then(data => {
     console.log('Success!', data);
     localStorage.setItem('studentos_token', data.access_token);
     window.location.href = '/app/dashboard';
   })
   .catch(err => console.error('Failed:', err));
   ```

If this works, the issue is in the React login component.

## Still Not Working?

### Check These:

1. ✅ Backend terminal shows: "Application startup complete"
2. ✅ Frontend terminal shows: "ready in XXX ms"
3. ✅ http://localhost:8001/docs opens (API docs)
4. ✅ http://localhost:5173 opens (login page)
5. ✅ No errors in browser console
6. ✅ Database file exists: `backend/student_os.db`

### Try a Fresh Start:

```bash
# Terminal 1: Stop backend (Ctrl+C), then:
cd backend
python app/cli.py bootstrap
python -m uvicorn app.main:app --reload --port 8001

# Terminal 2: Stop frontend (Ctrl+C), then:
cd frontend
npm install
npm run dev
```

Then try logging in again with:
- Email: `aarav.mehta@studentos.demo`
- Password: `Student@123`

---

## Need More Help?

Share these details:
1. **What error message do you see?** (exact text)
2. **What's in browser console?** (F12 → Console tab)
3. **What's in Network tab?** (F12 → Network tab, look at login request)
4. **Backend terminal output** when you try to login
5. **Does http://localhost:8001/docs open?**

With this info, I can help you fix the specific issue!
