# How to Run the Notification Dashboard

## Quick Start (2 terminals required)

### Terminal 1: Start Backend Server
```
cd C:\Users\vinu\Desktop\12968\backend
npm install
npm start
```
You should see: `Server running at http://localhost:4000`

### Terminal 2: Start Frontend Server
```
cd C:\Users\vinu\Desktop\12968\frontend
npm install
npm run dev
```
You should see: `Local: http://localhost:3000/`

### Open Browser
Go to: **http://localhost:3000**

---

## Step-by-Step (For Beginners)

### Step 1: Open Command Prompt or PowerShell (First Terminal)
- Press `Windows + R`
- Type `cmd` or `powershell`
- Click OK

### Step 2: Install Backend Dependencies
Paste this command:
```
cd C:\Users\vinu\Desktop\12968\backend && npm install
```
Wait 1-2 minutes for "added X packages" message.

### Step 3: Start Backend
Paste this command:
```
npm start
```
You should see: `Server running at http://localhost:4000`

**Leave this terminal open.**

### Step 4: Open Another Command Prompt (Second Terminal)
- Press `Windows + R`
- Type `cmd` or `powershell`
- Click OK

### Step 5: Install Frontend Dependencies
Paste this command:
```
cd C:\Users\vinu\Desktop\12968\frontend && npm install
```
Wait 2-3 minutes.

### Step 6: Start Frontend
Paste this command:
```
npm run dev
```
You should see:
```
VITE v4.5.14 ready
Local: http://localhost:3000/
```

**Leave this terminal open too.**

### Step 7: Open Browser
- Open Chrome, Firefox, or Edge
- Go to: **http://localhost:3000**
- You should see the **Notifications Dashboard**

---

## What You'll See

✅ Notification cards with blue dots (unread items)
✅ Filter buttons: All, Placement, Result, Event
✅ Click a card to mark it read (dot disappears)
✅ Fast filter switching (no glitches)

---

## Troubleshooting

### "npm: command not found"
- Install Node.js from https://nodejs.org (LTS version)
- Restart your terminal

### "Port 4000 already in use"
- Another app is using port 4000
- Change line in backend/server.js: `const PORT = 5000;` (or any unused port)

### "Port 3000 already in use"
- Another app is using port 3000
- Change in frontend/vite.config.js: `port: 5173,`

### "Cannot GET /api/notifications"
- Make sure backend is running (Terminal 1)
- Make sure frontend is running (Terminal 2)
- Both should show "listening" or "ready" messages

### Nothing loads after 10 seconds
- Wait longer (first load can be slow)
- Check browser console (F12) for errors

---

## To Stop
Press `Ctrl + C` in either terminal to stop that server.
