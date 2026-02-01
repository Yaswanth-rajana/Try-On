# Virtual Fitting Room (AI VTON) 👕✨

A robust, enterprise-ready Virtual Try-On system powered by Generative AI. This application allows users to upload a photo of themselves and a garment to realistically visualize how it would look, handling complex image processing and asynchronous job queues.

## 🚀 Key Features

*   **Generative AI Core**: High-fidelity virtual try-on using advanced diffusion models (Flux/Kling).
*   **Asynchronous Processing**: Robust job queue system (Status Polling) to handle long-running AI tasks without timeouts.
*   **Production Architecture**:
    *   **Rate Limiting**: IP-based throttling to prevent abuse.
    *   **User Auth & Quotas**: Guest access + Authenticated user limits (10 try-ons/day).
    *   **Disk Auto-Cleanup**: Self-maintaining system that deletes temp files every hour.
    *   **A/B Testing Framework**: Built-in capabilities to safely experiment with new models on a subset of traffic.
*   **Modern Frontend**:
    *   React + TypeScript + Tailwind CSS.
    *   Real-time Status Polling & Feedback.
    *   Dual Upload & Camera Support.

## 🛠️ Architecture

-   **Frontend**: React, Canvas API, Axios (Polling).
-   **Backend**: Node.js, Express, MongoDB (Jobs & Auth).
-   **AI Engine**: Python (Kaggle/Colab) bridge or External API (Replicate/HuggingFace).
-   **Infrastructure**: Docker & Docker Compose.

---

## 🏁 Getting Started

### Prerequisites

-   Node.js v18+
-   MongoDB (Local or Atlas)
-   Docker (Optional, for production deployment)

### Option A: Quick Start (Local)

1.  **Clone the repository**
    ```bash
    git clone <repo-url>
    cd try-on-project
    ```

2.  **Backend Setup**
    ```bash
    cd backend
    npm install
    # Create .env file (see Config section below)
    npm run dev
    ```
    *Server will start on http://localhost:5001*

3.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    npm start
    ```
    *App will run on http://localhost:3000*

### Option B: Docker Deployment 🐳

Build and run the entire stack (Backend + Mongo) with one command:

```bash
docker-compose up --build
```

The backend will be available at `http://localhost:5001`.

---

## ⚙️ Configuration (.env)

Create a `.env` file in `backend/`:

```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/try-on-db
JWT_SECRET=your_super_secret_key_change_this
FRONTEND_URL=http://localhost:3000

# AI Configuration
VTON_STABLE_MODEL=v1
VTON_EXPERIMENTAL_MODEL=v2
VTON_EXPERIMENT_RATE=0.0 (0 to 1.0)
```

## 🧹 Maintenance

The system includes an automatic **Disk Cleanup Service**.
-   **Frequency**: Runs every 1 hour.
-   **Target**: Deletes files in `uploads/temp` older than 24 hours.
-   **Log**: outputs to console/logger on completion.

## 🧪 Testing

Run the end-to-end async flow test:
```bash
cd backend
node test_async_flow.js
```

## 📄 API Documentation

Full interactive API documentation is available via Swagger UI:

- **Local URL**: `http://localhost:5001/api-docs`

### Key Endpoints
- **POST** `/api/v1/vton/generate`: Submit a job (multipart/form-data).
- **GET** `/api/v1/vton/status/:jobId`: Check job status.
- **POST** `/api/v1/auth/login`: User login.

## 🚀 Deployment

### Production Checklist
1.  **Environment Variables**: Ensure all required vars in `.env` are set (Use strictly typed values, typically validated on startup).
    - `NODE_ENV=production`
    - `JWT_SECRET`: Must be a long, random string (>32 chars).
2.  **Security**:
    - Enable HTTPS (SSL/TLS) via Nginx or Cloud Load Balancer.
    - Set `FRONTEND_URL` to the actual domain to enforce CORS.
3.  **Docker**:
    - Use the provided `Dockerfile` and `docker-compose.yml`.
    - Recommended: Run behind a reverse proxy (Nginx/Traefik).

## ❓ Troubleshooting

**Q: Server fails to start with "FATAL ERROR: Env validation failed"**
A: Check your `.env` file. We implement strict validation. Ensure `JWT_SECRET` is strong enough and all URI fields are valid.

**Q: "Daily try-on limit reached"**
A: This is expected if you exceeded the quota (10/day). For testing, you can increase `DAILY_TRY_ON_LIMIT` in `backend/config/constants.js`.

**Q: AI Generation fails or hangs**
A: Ensure the External AI service path (Kaggle/Replicate) is reachable. Check backend logs for specific "Inference Service" errors.

