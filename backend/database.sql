DROP DATABASE IF EXISTS investments_db;
CREATE DATABASE investments_db;
USE investments_db;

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

INSERT INTO investment_products (id, name, investment_type, tenure_months, annual_yield, risk_level, min_investment, description)
VALUES
    (UUID(), 'Tech Growth Fund', 'etf', 60, 10.50, 'high', 1000.00, 'Invest in a diversified portfolio of high-growth technology companies.'),
    (UUID(), 'Stable Bond Portfolio', 'bond', 36, 4.20, 'low', 500.00, 'A selection of government and corporate bonds offering steady returns with low risk.'),
    (UUID(), 'Real Estate Income', 'other', 120, 7.80, 'moderate', 2500.00, 'Invest in a fund that holds income-generating commercial real estate properties.'),
    (UUID(), 'Diversified Mutual Fund', 'mf', 48, 8.10, 'moderate', 750.00, 'A balanced mutual fund investing across various sectors for moderate growth and stability.');
INSERT INTO investment_products (id, name, investment_type, tenure_months, annual_yield, risk_level, min_investment, description)
VALUES
    (UUID(), 'Global Index ETF', 'etf', 120, 9.20, 'moderate', 1000.00, 'Tracks major global stock market indices for diversified exposure.'),
    (UUID(), 'Emerging Markets Bond', 'bond', 84, 6.50, 'high', 750.00, 'Higher yield bonds from developing economies, comes with increased risk.'),
    (UUID(), 'High-Yield Savings FD', 'fd', 12, 3.80, 'low', 5000.00, 'Fixed deposit with competitive interest rates and guaranteed returns.'),
    (UUID(), 'Sustainable Energy Fund', 'mf', 96, 7.00, 'moderate', 1200.00, 'Invests in companies focused on renewable energy and sustainable technologies.'),
    (UUID(), 'Precious Metals ETF', 'etf', 60, 5.10, 'low', 800.00, 'Invests in a basket of gold, silver, and other precious metals as a hedge against inflation.');
