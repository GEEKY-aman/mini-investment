# Investment Platform Backend and Frontend

This project provides a robust backend for an investment platform, built with Node.js, Express, and MySQL, alongside a Next.js frontend. It includes features for user authentication, investment product management, user investments, and transaction logging, with several AI-powered integrations. The application is now focused solely on regular user functionality, with all admin-specific features removed.

## Table of Contents

- [Features](#features)
- [Predefined Schemas (MySQL)](#predefined-schemas-mysql)
- [Setup and Installation](#setup-and-installation)
- [API Endpoints (Postman Collection)](#api-endpoints-postman-collection)
- [AI Integration Notes](#ai-integration-notes)
- [Running Tests](#running-tests)
- [Docker Setup](#docker-setup)
- [Future Enhancements](#future-enhancements)

## Features

- **User Authentication**: Secure signup with JWT, password strength indicator, login, and password reset (OTP/email-based). The frontend includes pages for signup, login, forgot password, and reset password.
- **Investment Products**: Users can fetch a list of available products. Includes AI for auto-generating product descriptions and suggesting products based on user risk appetite. The frontend displays investment products, integrates with the suggestion feature, and allows direct navigation to the investments page upon clicking 'Invest Now'.
- **Investments**: Users can invest in products with business rules enforcement (e.g., insufficient balance). Users can view their investment portfolio, including returns. Includes AI for generating portfolio insights. The frontend displays the user's portfolio and insights, and allows making new investments.
- **Transaction Logger**: Logs all API calls with detailed information (endpoint, method, status code, error message). Users can fetch their own logs and get AI-summarized error reports. The frontend provides a view for transaction logs and error summaries.

## Predefined Schemas (MySQL)

The following tables are used in the database:

### `users` Table
```sql
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    risk_appetite ENUM('low','moderate','high') DEFAULT 'moderate',
    balance DECIMAL(12,2) DEFAULT 0.00,
    reset_password_token VARCHAR(255),
    reset_password_expires DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### `investment_products` Table
```sql
CREATE TABLE investment_products (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(255) NOT NULL,
    investment_type ENUM('bond','fd','mf','etf','other') NOT NULL,
    tenure_months INT NOT NULL,
    annual_yield DECIMAL(5,2) NOT NULL,
    risk_level ENUM('low','moderate','high') NOT NULL,
    min_investment DECIMAL(12,2) DEFAULT 1000.00,
    max_investment DECIMAL(12,2),
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### `investments` Table
```sql
CREATE TABLE investments (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    invested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active','matured','cancelled') DEFAULT 'active',
    expected_return DECIMAL(12,2),
    maturity_date DATE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES investment_products(id) ON DELETE CASCADE
);
```

### `transaction_logs` Table
```sql
CREATE TABLE transaction_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id CHAR(36),
    email VARCHAR(255),
    endpoint VARCHAR(255) NOT NULL,
    http_method ENUM('GET','POST','PUT','DELETE','OPTIONS') NOT NULL,
    status_code INT NOT NULL,
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## Setup and Installation

### Prerequisites
- Node.js (v18 or higher)
- npm
- Docker and Docker Compose
- MySQL client (optional, for direct database access)

### Local Setup (without Docker)

1.  **Clone the repository:**
    ```bash
    git clone <repository_url>
    cd eeeee
    ```

2.  **Backend Setup:**
    ```bash
    cd backend
    npm install
    ```

3.  **Frontend Setup:**
    ```bash
    cd frontend
    npm install
    npm install axios # Install axios for API requests
    ```

4.  **Database Setup:**
    -   Create a MySQL database named `investments_db` (or whatever you configure in your `.env` file).
    -   Execute the SQL schemas from `backend/database.sql` to create the necessary tables.

5.  **Environment Variables:**
    -   Create a `.env` file in the `backend` directory with the following content:
        ```
        PORT=5000
        DB_HOST=localhost
        DB_USER=root
        DB_PASSWORD=password
        DB_DATABASE=investments_db
        JWT_SECRET=supersecretjwtkey
        ```
    -   Create a `.env.local` file in the `frontend` directory with the following content:
        ```
        NEXT_PUBLIC_BACKEND_URL=http://localhost:5000/api
        ```

6.  **Run the backend:**
    ```bash
    cd backend
    npm start
    ```

7.  **Run the frontend:**
    ```bash
    cd frontend
    npm run dev
    ```

### Docker Setup

1.  **Ensure Docker is running.**
2.  **Create a `.env` file in the project root directory** (`/Users/amanvijay/Downloads/eeeeee/`) with the following content:
    ```
    DB_HOST=db
    DB_USER=root
    DB_PASSWORD=mysecretpassword
    DB_DATABASE=investments_db
    DB_DATABASE_TEST=investments_test_db
    JWT_SECRET=supersecretjwtkey
    PORT=5000
    ```

3.  **Build and run the Docker containers:**
    From the project root (`/Users/amanvijay/Downloads/eeeeee/`):
    ```bash
    docker-compose up --build -d
    ```
    This will start the MySQL database, backend, and frontend services. The backend will be accessible on `http://127.0.0.1:5001` and the frontend on `http://localhost:3000`.

## API Endpoints (Postman Collection)

A Postman collection file `backend/postman_collection.json` is provided with all the implemented API endpoints.

**To use it:**
1.  Import `backend/postman_collection.json` into Postman.
2.  After a successful user login (Auth -> User Login), copy the `token` from the response.
3.  Replace `YOUR_JWT_TOKEN_HERE` in the `x-auth-token` header of all authenticated requests with your copied token.
4.  For product-specific operations (Update/Delete), retrieve a `PRODUCT_ID_HERE` from the "Get Products" endpoint.
5.  For log fetching, you might need a `USER_UUID_HERE`.

## Frontend API Usage

The frontend application (Next.js) interacts with the backend APIs using `axios`.
-   **API Utility**: `frontend/lib/api.ts` configures an Axios instance, setting the base URL and including a request interceptor to attach JWT tokens from `localStorage`.
-   **Authentication**:
    -   `frontend/app/auth/signup/page.tsx`: Handles user registration, now including a password strength indicator.
    -   `frontend/app/auth/login/page.tsx`: Handles user login.
    -   `frontend/app/auth/forgot-password/page.tsx`: Initiates the password reset process.
    -   `frontend/app/auth/reset-password/[token]/page.tsx`: Allows users to set a new password using a reset token.
-   **Products**:
    -   `frontend/app/products/page.tsx`: Fetches and displays investment products, integrates with the AI product suggestion feature, and now navigates directly to the investments page when 'Invest Now' is clicked.
-   **Investments**:
    -   `frontend/app/investments/page.tsx`: Displays the user's investment portfolio, allows new investments, and shows AI-generated portfolio insights.
-   **Logs**:
    -   `frontend/app/logs/page.tsx`: Fetches and displays transaction logs, and integrates with the AI error summarization feature.

## AI Integration Notes

The backend integrates AI features, currently implemented using rule-based logic for demonstration purposes. These can be extended with actual AI/ML models.

-   **Password Strength Indicator**: The frontend signup page now includes a client-side password strength indicator for user feedback.
-   **Auto-generate Product Descriptions**: The `/api/products/generate-description` endpoint generates a descriptive text from structured product fields. (Currently used by the backend, not directly exposed in frontend UI).
-   **Suggest Products**: The `/api/products/suggestions` endpoint suggests products based on the user's `risk_appetite` and annual yield. Integrated into `frontend/app/products/page.tsx`.
-   **Generate Portfolio Insights**: The `/api/investments/portfolio/insights` endpoint provides basic summaries of a user's investment portfolio, including risk and investment type distribution. Integrated into `frontend/app/investments/page.tsx`.
-   **Summarize Errors**: The `/api/logs/errors/summary` endpoint groups and summarizes unique error messages from transaction logs per user. Integrated into `frontend/app/logs/page.tsx`.

## Running Tests

Unit tests are written using Jest and Supertest. To run the tests:

**Within the Docker container (recommended):**
```bash
docker-compose exec backend npm test
```

**Locally (ensure MySQL is running and test database is configured):**
```bash
cd backend
npm test
```

**Note**: The test suite will drop and recreate the `investments_test_db` database for a clean state before each run.

## Future Enhancements

-   Implement a more sophisticated AI/ML model for product descriptions, suggestions, and portfolio insights.
-   Integrate with a real email service for password reset OTPs.
-   Add more comprehensive unit and integration tests.
-   Implement pagination, filtering, and sorting for API endpoints.
-   Add real-time updates for investments using WebSockets.
-   Improve error handling and validation across all API endpoints.
