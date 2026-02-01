# Contributing to Virtual Try-On

Thank you for your interest in contributing to the Virtual Try-On Project! We welcome contributions from the community.

## 🤝 Code of Conduct
Please communicate with kindness and respect. Harassment or abusive behavior will not be tolerated.

## 🛠 Feature Request & Bug Reports
- **Bug Reports**: Please include reproduction steps, expected vs. actual behavior, and environment details.
- **Feature Requests**: Describe the problem you are solving and your proposed solution.

## 💻 Development Workflow

1.  **Fork** the repository and clone it locally.
2.  **Create a branch** for your feature or fix:
    ```bash
    git checkout -b feature/amazing-feature
    # or
    git checkout -b fix/critical-bug
    ```
3.  **Install Dependencies**:
    ```bash
    npm install
    cd backend && npm install
    cd ../frontend && npm install
    ```
4.  **Backend Development**:
    - Configure `.env` in `backend/` (see README).
    - Run `npm run dev` in `backend/`.
5.  **Frontend Development**:
    - Run `npm start` in `frontend/`.

## ✅ Coding Standards

- **Style**: Use Prettier and ESLint.
- **Tests**: 
  - Write unit tests for new backend services or controllers.
  - Run `npm test` in backend to ensure no regressions.
- **Commits**: Use conventional commits (e.g., `feat: add new button`, `fix: login error`).

## 🔀 Pull Request Process

1.  Push your branch to your fork.
2.  Open a Pull Request against the `main` branch.
3.  Fill out the PR template completely.
4.  Ensure all tests and checks pass.
5.  Wait for review!
