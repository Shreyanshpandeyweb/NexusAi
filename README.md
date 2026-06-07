# NexusAI — Premium Personal Finance Dashboard & RAG Assistant

NexusAI is a modern, dark-themed, glassmorphic full-stack application that combines an intelligent **Expense Tracker Dashboard** with an advanced **Retrieval-Augmented Generation (RAG) Document Assistant** powered by local Large Language Models (LLMs).

---

## 🚀 Key Features

### 📊 Expense Tracker & Financial Dashboard
* **Dynamic Visualization**: High-fidelity, responsive data visualizations using Recharts (Pie Chart, Area Chart, and Bar Chart) styled to match the dark glassmorphic theme.
* **Smart CRUD Operations**: Instantly log and categorize your expenses. The UI updates state automatically without reloading.
* **Persistent Storage**: All transactions are saved in MongoDB Atlas and associated with the user's specific account.

### 🤖 RAG Document Assistant
* **Document Parsing**: Local PDF parsing and text extraction using PyMuPDF.
* **Vector Embeddings & Search**: Text is split into semantic chunks, vectorized with HuggingFace Sentence Transformers, and stored in a local ChromaDB instance.
* **Chat with Documents**: Ask questions regarding your uploaded PDFs. The application retrieves relevant chunks and synthesizes an answer using a locally running **Ollama** LLM (e.g., Llama 3.2).

### 🔒 Security & Session Management
* **Route Guarding**: Private dashboard and chat routes are protected using React Route Guards.
* **JWT-Based Session**: JWT tokens securely authorize requests from the frontend to the Flask API.
* **Secure Hashing**: Passwords are saved as secure hashes (`pbkdf2:sha256`) in MongoDB.
* **Global Redux Store**: Fast, centralized user state management using Redux Toolkit.

---

## 🛠️ Tech Stack

### Frontend
* **Core**: React.js (Vite)
* **State Management**: Redux Toolkit & React-Redux
* **Routing**: React Router DOM
* **Styling**: Tailwind CSS & Vanilla CSS
* **Charts**: Recharts
* **Icons & Rendering**: Lucide React & React Markdown

### Backend
* **Web Framework**: Flask & Flask-CORS
* **Authorization**: Flask-JWT-Extended
* **Database**: MongoDB Atlas (via PyMongo)
* **Vector Database**: ChromaDB
* **AI Orchestration**: LangChain & Sentence Transformers
* **PDF Parser**: PyMuPDF (`fitz`)

### Local LLM
* **Engine**: Ollama
* **Model**: Llama 3.2 (or any local model of choice)

---

## 📁 Project Structure

```text
genailab/
├── run.py                 # Master entry point script to run both services
├── README.md              # Documentation
├── backend/               # Flask API
│   ├── App.py             # Main entry point and Blueprint registration
│   ├── requirements.txt   # Python Dependencies
│   ├── login.py           # Authentication routes
│   ├── register.py        # Registration routes
│   ├── chatStore.py       # History storage
│   ├── db.py              # MongoDB Initialization
│   ├── Expance/           # Expense Tracker Blueprint
│   ├── rag/               # PDF Parsing and Vector Store routes
│   └── embeddings/        # Sentence embeddings routes
└── frontend/              # Vite React App
    ├── src/
    │   ├── components/    # Reusable UI elements (Navbar, Login, AddExpense, etc.)
    │   ├── pages/         # Page containers (Home, Dashboard, RAG Chat)
    │   ├── redux/         # Redux Store and Slices (userSlice)
    │   ├── App.jsx        # Routing configuration
    │   └── main.jsx       # App initialization
    ├── package.json       # Node.js dependencies
    └── tailwind.config.js # Tailwind CSS Configuration
```

---

## ⚙️ Setup & Configuration

### Prerequisites
* **Python** 3.9+ installed
* **Node.js** 18+ and **npm** installed
* **Ollama** installed (Run local models)

---

### Step 1: Install & Set Up Ollama
1. Download Ollama from the [official website](https://ollama.com/).
2. Pull the default LLM model used in NexusAI (`llama3.2`):
   ```bash
   ollama pull llama3.2
   ```

---

### Step 2: Configure Environment Variables
Inside the `backend/` directory, create a `.env` file containing:

```env
MONGO_URI="your-mongodb-atlas-connection-string"
JWT_SECRET_KEY="your-jwt-secret-key"
```

---

### Step 3: Run the Application (Automatic Launcher)
NexusAI includes a master script `run.py` in the root directory that automatically:
1. Creates a Python virtual environment (`venv`) inside `backend/`.
2. Installs backend dependencies from `backend/requirements.txt`.
3. Installs frontend dependencies (`node_modules`) inside `frontend/`.
4. Launches both the **Flask Backend Server** (port 5000) and **Vite Frontend Server** (port 5173) concurrently.

Simply run the command below from the root of the project:

```bash
python3 run.py
```

Once running, navigate to:
* **Frontend UI**: [http://localhost:5173/](http://localhost:5173/)
* **Backend API**: [http://localhost:5000/](http://localhost:5000/)

---

## 👥 Authors
* **Shreyanshpandeyweb** (Main developer & owner)
