# STUDENT OS - Visual Testing Checklist

## 🎯 Testing Instructions

### Login Credentials
- **Student (declining pattern)**: aarav.mehta@studentos.demo / Student@123
- **Admin**: admin.college@studentos.demo / College@123

### Testing Sequence

---

## ✅ 1. Dashboard (`/app/dashboard`)

### Hero Section
- [ ] Gradient background with blur orbs visible
- [ ] "YOUR INTELLIGENCE" badge displays
- [ ] Welcome message shows student's first name
- [ ] Text is readable and properly styled

### Metrics Row
- [ ] 4 metric cards animate in
- [ ] Icons display correctly
- [ ] Values show real data (not "--")
- [ ] Hover effects work (cards elevate)

### Academic Overview
- [ ] Large progress ring (180px) animates from 0 to value
- [ ] Ring color matches performance (emerald/teal/amber/red)
- [ ] Subject bar chart displays with gradient
- [ ] Chart has proper spacing and labels
- [ ] Hover tooltips appear on bars

### Performance Insights
- [ ] Performance trend line chart displays
- [ ] Theory vs Practical bar chart shows
- [ ] Charts are responsive
- [ ] Data labels are readable

### Latest Grey Areas
- [ ] Insight cards display (max 4)
- [ ] Cards have category-specific colors
- [ ] Badges show (category, priority, confidence)
- [ ] Hover animation works (card elevates)
- [ ] "View All" button visible

---

## ✅ 2. Insights (`/app/insights`)

### Hero Section
- [ ] Purple gradient background
- [ ] "INTELLIGENCE EXPLORER" badge
- [ ] Title and description readable

### Stats Cards
- [ ] 4 stat cards (Total, High, Medium, Low)
- [ ] Animations stagger correctly
- [ ] Values match insight counts

### Filters
- [ ] 4 filter buttons (All, High, Medium, Low)
- [ ] Active filter has glow effect
- [ ] Clicking changes filter
- [ ] Insights update based on filter

### Insight Cards
- [ ] Cards display with category colors
- [ ] Icons rotate on hover
- [ ] Click expands card
- [ ] Expanded shows supporting evidence
- [ ] Recommended action displays
- [ ] Metadata section visible
- [ ] Action buttons work

---

## ✅ 3. Growth (`/app/growth`)

### Hero Section
- [ ] Emerald gradient background
- [ ] "GROWTH JOURNEY" badge displays

### Stats Row
- [ ] Streak counter with flame icon
- [ ] Flame animates (pulse/rotate)
- [ ] Active days counter
- [ ] Completed goals counter

### Activity Calendar
- [ ] "This Week" section shows 7 days
- [ ] Days have hover tooltips
- [ ] Intensity colors show activity level
- [ ] Weekday labels display

### 90-Day Heatmap
- [ ] Grid displays (13 columns)
- [ ] Color intensity varies
- [ ] Hover shows tooltip
- [ ] Legend displays (Less → More)

### Achievements
- [ ] 6 achievement cards display
- [ ] Earned badges have checkmark
- [ ] Locked badges show progress bar
- [ ] Icons and colors correct

### Recent Activities
- [ ] Timeline displays
- [ ] Activity icons show
- [ ] Dates display correctly
- [ ] Hover effect works

---

## ✅ 4. Planner (`/app/planner`)

### Hero Section
- [ ] Blue gradient background
- [ ] "New Goal" button prominent
- [ ] Button hover effect works

### Stats
- [ ] Active goals count
- [ ] Completed goals count
- [ ] Total progress percentage

### New Goal Modal
- [ ] Clicking "New Goal" opens modal
- [ ] Backdrop blur visible
- [ ] Form fields work (title, description, date)
- [ ] "Create Goal" button works
- [ ] "Cancel" closes modal
- [ ] ESC key closes modal (optional)

### Active Goals
- [ ] Goal cards display
- [ ] Progress bars show task completion
- [ ] Days left indicator color-coded
- [ ] Tasks have checkboxes
- [ ] Clicking task toggles completion
- [ ] Completed tasks strikethrough
- [ ] "Mark as Complete" appears at 100%

### Completed Goals
- [ ] Compact display
- [ ] Emerald theme
- [ ] Completion date shows
- [ ] Sparkle icon visible

---

## ✅ 5. Mentor (`/app/mentor`)

### Welcome State (Before First Message)
- [ ] Hero section displays
- [ ] Indigo gradient background
- [ ] Floating sparkle icon animates
- [ ] 4 suggested question cards
- [ ] Cards have category labels
- [ ] Hover effects work
- [ ] Clicking suggestion starts chat

### Chat Interface
- [ ] Hero section hides after first message
- [ ] User messages on right (accent theme)
- [ ] AI messages on left (indigo theme)
- [ ] Message bubbles styled correctly
- [ ] AI thinking indicator (3 dots) animates
- [ ] Auto-scroll to bottom works

### Input Area
- [ ] Large text input styled
- [ ] Focus ring appears on focus
- [ ] Send button disabled when empty
- [ ] Send button hover effect
- [ ] Pressing Enter sends message
- [ ] Input clears after send

---

## ✅ 6. Profile (`/app/profile`)

### Hero Section
- [ ] Accent/teal gradient
- [ ] Shows student name in heading
- [ ] "Edit Profile" button visible
- [ ] Button toggles to "Save Changes"

### Basic Information
- [ ] 4 fields (Name, Email, Department, Semester)
- [ ] Icons display for each field
- [ ] Edit mode enables inputs
- [ ] Email field always disabled
- [ ] Save updates profile

### Career Interests
- [ ] Briefcase icon section
- [ ] Text displays in read mode
- [ ] Textarea appears in edit mode
- [ ] Updates save correctly

### Skills Management
- [ ] "Add Skill" button works
- [ ] Input field appears
- [ ] Enter key adds skill
- [ ] Skill tags display
- [ ] Level shows on each tag
- [ ] Hover shows remove button (X)
- [ ] Removing skill works

### Skill Radar Chart
- [ ] Radar chart displays
- [ ] Top 6 skills shown
- [ ] Axes labeled with skill names
- [ ] Teal fill and stroke
- [ ] Legend shows scale (1-5)

### Stats Sidebar
- [ ] 3 stat cards
- [ ] Icons and values correct
- [ ] Gradient backgrounds

---

## ✅ 7. Diagnostics (`/app/diagnostics`)

### Subject Selection
- [ ] Cyan gradient hero
- [ ] Subject cards in grid
- [ ] BookOpen icons
- [ ] Hover elevation works
- [ ] Click navigates to topics

### Topic Selection
- [ ] "Back to Subjects" button works
- [ ] Topic cards display
- [ ] Target icons show
- [ ] Click starts quiz

### Quiz Interface
- [ ] Progress bar displays
- [ ] Question counter correct
- [ ] Difficulty badge shows
- [ ] Options display as radio buttons
- [ ] Selected option highlighted
- [ ] "Previous" button works
- [ ] "Next" button works
- [ ] "Submit" appears on last question
- [ ] Submit disabled until all answered

### Results View
- [ ] Large percentage display
- [ ] Grade badge color-coded
- [ ] Celebration icon
- [ ] Correct/incorrect counts
- [ ] Topic breakdown displays
- [ ] Progress bars animate
- [ ] "Take Another Quiz" works

---

## 🎨 General Visual Checks

### Typography
- [ ] Inter font loads correctly
- [ ] Font weights vary appropriately
- [ ] Text hierarchy clear
- [ ] All text readable

### Colors
- [ ] Gradients render smoothly
- [ ] No color clashes
- [ ] Category colors consistent
- [ ] Contrast sufficient for accessibility

### Animations
- [ ] Page load animations smooth
- [ ] Hover effects responsive
- [ ] No animation jank
- [ ] Loading states work

### Responsive Design
- [ ] Test at 1920px width
- [ ] Test at 1366px width
- [ ] Test at 768px width (tablet)
- [ ] Test at 375px width (mobile)
- [ ] Charts resize properly
- [ ] Grids collapse appropriately

### Interactions
- [ ] All buttons clickable
- [ ] Forms submit correctly
- [ ] Navigation works
- [ ] No console errors
- [ ] API calls succeed

---

## 🐛 Common Issues to Check

### Performance
- [ ] No excessive re-renders
- [ ] Charts load within 1 second
- [ ] Animations don't lag
- [ ] Images optimized

### Data
- [ ] No hardcoded values in charts
- [ ] Empty states handle no data
- [ ] Loading states appear
- [ ] Error messages clear

### Browser Compatibility
- [ ] Chrome/Edge (primary)
- [ ] Firefox
- [ ] Safari (if available)

---

## ✨ Polish Details

### Micro-interactions
- [ ] Button press feedback (scale down)
- [ ] Card hover elevation
- [ ] Icon hover rotations
- [ ] Smooth color transitions

### Empty States
- [ ] Icons animate (float/bounce)
- [ ] Messages helpful
- [ ] CTAs prominent

### Loading States
- [ ] Skeleton screens appear
- [ ] Shimmer animation smooth
- [ ] Replace with content cleanly

---

## 🎯 User Flow Test

Complete this flow:
1. [ ] Login as student
2. [ ] View dashboard (all data loads)
3. [ ] Navigate to Insights (filter works)
4. [ ] Expand an insight (evidence shows)
5. [ ] Navigate to Growth (heatmap loads)
6. [ ] Navigate to Planner (create a goal)
7. [ ] Add a task to goal
8. [ ] Complete a task
9. [ ] Navigate to Mentor (send a message)
10. [ ] Navigate to Profile (add a skill)
11. [ ] Navigate to Diagnostics (take a quiz)
12. [ ] Submit quiz (see results)
13. [ ] Logout

If all steps work smoothly, transformation is successful! ✨

---

## 📝 Notes

- Test with actual student data (aarav.mehta)
- Check network tab for API responses
- Monitor console for errors
- Take screenshots of each page for documentation

---

**Testing Time Estimate**: 30-45 minutes for thorough check
**Priority**: Focus on Dashboard, Insights, Growth first (core experiences)
