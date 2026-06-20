# How to run the AI Resume Analyzer

The web UI lives in **`ai-resume-analyzer/frontend`**. The API lives in **`ai-resume-analyzer/backend`**.

You can start the UI from **either** folder:

- **From the project root** (`AI-Project`): `npm run dev`  
  (uses the root `package.json`, which forwards to the frontend.)

- **From the frontend folder**:  
  `cd ai-resume-analyzer/frontend` then `npm run dev`

Do **not** run `npm run dev` only in a folder that has no `package.json`—you will get `ENOENT` and no server will start, so the browser will show “This site can’t be reached.”

---

## One-time setup

1. **Node.js**  
   Install Node 18+ from [https://nodejs.org](https://nodejs.org).

2. **Frontend dependencies**  
   From the project root:

   ```powershell
   npm run install:frontend
   ```

   Or:

   ```powershell
   cd ai-resume-analyzer\frontend
   npm install
   ```

3. **Python backend** (separate terminal)

   ```powershell
   cd ai-resume-analyzer\backend
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

   If you don’t have a venv yet:

   ```powershell
   cd ai-resume-analyzer\backend
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

4. **MongoDB**  
   Install and start MongoDB locally, or set `MONGO_URI` in `ai-resume-analyzer/backend/.env`.

5. **Environment file**  
   Copy `ai-resume-analyzer/backend/.env.example` to `ai-resume-analyzer/backend/.env` and set at least `GEMINI_API_KEY` for full AI parsing (optional for a quick demo if you only need the app to start).

6. **Job search index (optional)**  
   From `ai-resume-analyzer/backend` with venv active:

   ```powershell
   python scripts\setup_faiss.py
   ```

---

## Run for a demo (two terminals)

**Terminal 1 — API**

```powershell
cd ai-resume-analyzer\backend
$env:PYTHONPATH = "."
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Terminal 2 — Web UI**

From project root:

```powershell
cd "D:\University\6th semester\AI Lab\AI-Project"
npm run dev
```

Or from frontend:

```powershell
cd ai-resume-analyzer\frontend
npm run dev
```

**Open in the browser**

- Local: [http://localhost:5173](http://localhost:5173)  
- Same Wi‑Fi (other device): use the “Network” URL printed in the terminal (Vite is configured with `host: true`).

The UI calls the API at `http://localhost:8000`. Keep the backend running while you use the site.

---

## Quick checks if the page won’t load

1. After `npm run dev`, the terminal must show something like `Local: http://localhost:5173/`. If you see an npm `ENOENT` error, you are in the wrong directory—use the root `AI-Project` folder or `ai-resume-analyzer\frontend`.

2. If the port is busy, stop other apps using 5173 or change the port in `ai-resume-analyzer/frontend/vite.config.js`.

3. For login / upload errors, confirm MongoDB is running and Terminal 1 (uvicorn) shows no crash on startup.
