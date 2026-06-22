# Guild Auth Backend

A production-grade authentication backend built with Node.js, Express.js, PostgreSQL, and Prisma. This project implements complete authentication functionality with JWT tokens, refresh token rotation, password reset, email verification, and comprehensive security best practices.

## 🚀 Features

### Authentication
- ✅ User Registration with email validation
- ✅ User Login with password verification
- ✅ JWT Access Tokens (15 minutes)
- ✅ Refresh Token Rotation (7 days)
- ✅ Secure HttpOnly Cookies
- ✅ Password Reset with token validation
- ✅ Email Verification
- ✅ Change Password functionality

### Security
- ✅ Helmet for secure HTTP headers
- ✅ CORS protection
- ✅ Rate limiting (5 requests per 15 minutes for auth routes)
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ SQL injection protection via Prisma ORM
- ✅ Token blacklisting for logout
- ✅ Input validation and sanitization
- ✅ Secure password requirements

### Architecture
- ✅ Modular project structure
- ✅ Service layer pattern
- ✅ Repository pattern for data access
- ✅ Custom middleware for authentication
- ✅ Global error handling
- ✅ Request validation middleware
- ✅ Audit logging

### Additional Features
- ✅ Role-Based Access Control (RBAC)
- ✅ UUID for user identification
- ✅ Pagination utilities
- ✅ Comprehensive API documentation (Swagger/OpenAPI)
- ✅ Structured logging with Morgan
- ✅ Health check endpoint
- ✅ Database connection retry logic
- ✅ Graceful shutdown handling

## 📋 Tech Stack

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Validation**: express-validator
- **Security**: Helmet, CORS, Rate Limiting
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest + Supertest
- **Logging**: Morgan
- **Code Quality**: ESLint + Prettier
- **Containerization**: Docker & Docker Compose

## 📁 Project Structure

```
Guild/
├── src/
│   ├── config/              # Configuration files
│   │   ├── database.js      # Database connection config
│   │   └── swagger.js       # Swagger documentation
│   ├── controllers/         # Request handlers
│   │   ├── auth.controller.js
│   │   └── user.controller.js
│   ├── services/            # Business logic
│   │   ├── auth.service.js
│   │   └── user.service.js
│   ├── repositories/        # Data access layer
│   │   └── auth.repository.js
│   ├── routes/              # API routes
│   │   ├── auth.routes.js
│   │   └── user.routes.js
│   ├── middleware/          # Express middleware
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── notFound.middleware.js
│   │   ├── validation.middleware.js
│   │   └── rateLimiter.js
│   ├── validators/          # Input validation rules
│   │   └── auth.validator.js
│   ├── utils/               # Utility functions
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   ├── jwt.js
│   │   ├── password.js
│   │   ├── logger.js
│   │   ├── tokenGenerator.js
│   │   └── pagination.js
│   ├── prisma/              # Database schema
│   │   └── schema.prisma
│   ├── app.js               # Express app setup
│   └── server.js            # Server entry point
├── tests/                   # Test files
│   ├── auth.test.js
│   └── setup.js
├── prisma/
│   ├── migrations/          # Database migrations
│   └── seed.js              # Database seeding
├── .env.example             # Environment variables example
├── .eslintrc.json           # ESLint configuration
├── .prettierrc               # Prettier configuration
├── .gitignore               # Git ignore rules
├── package.json             # Dependencies and scripts
├── jest.config.js           # Jest configuration
├── Dockerfile               # Docker image configuration
├── docker-compose.yml       # Docker Compose configuration
└── README.md                # This file
```

## ⚙️ Installation

### Prerequisites
- Node.js v18 or higher
- PostgreSQL 12 or higher
- Docker & Docker Compose (optional)

### Local Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Guild
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   DATABASE_URL=postgresql://user:password@localhost:5432/guild_auth_db
   JWT_ACCESS_SECRET=your_super_secret_access_token_key_min_32_chars
   JWT_REFRESH_SECRET=your_super_secret_refresh_token_key_min_32_chars
   JWT_ACCESS_EXPIRE=15m
   JWT_REFRESH_EXPIRE=7d
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Create PostgreSQL database**
   ```bash
   createdb guild_auth_db
   ```

5. **Run Prisma migrations**
   ```bash
   npx prisma migrate dev
   ```

6. **Start the server**
   ```bash
   npm run dev
   ```

Server will start at `http://localhost:5000`

### Docker Setup

1. **Start services with Docker Compose**
   ```bash
   docker-compose up -d
   ```

   This will:
   - Create and start a PostgreSQL container
   - Create and start the Node.js application container
   - Run database migrations automatically
   - Initialize the database

2. **View logs**
   ```bash
   docker-compose logs -f app
   ```

3. **Stop services**
   ```bash
   docker-compose down
   ```

## 🌐 API Endpoints

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication Endpoints

#### Register User
```
POST /auth/register
Content-Type: application/json

{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass@123",
  "confirmPassword": "SecurePass@123"
}

Response: 201 Created
{
  "success": true,
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "uuid": "uuid",
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isVerified": false,
      "createdAt": "2024-01-01T00:00:00Z"
    },
    "accessToken": "token",
    "refreshToken": "token"
  }
}
```

#### Login User
```
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass@123"
}

Response: 200 OK
{
  "success": true,
  "statusCode": 200,
  "message": "User logged in successfully",
  "data": {
    "user": { ... },
    "accessToken": "token",
    "refreshToken": "token"
  }
}
```

#### Refresh Access Token
```
POST /auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "token"
}

Response: 200 OK
{
  "success": true,
  "statusCode": 200,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "new_token",
    "refreshToken": "new_token"
  }
}
```

#### Logout
```
POST /auth/logout
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "success": true,
  "statusCode": 200,
  "message": "Logged out successfully"
}
```

#### Change Password
```
POST /auth/change-password
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "currentPassword": "OldPass@123",
  "newPassword": "NewPass@123",
  "confirmPassword": "NewPass@123"
}

Response: 200 OK
```

#### Forgot Password
```
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}

Response: 200 OK
```

#### Reset Password
```
POST /auth/reset-password/:token
Content-Type: application/json

{
  "newPassword": "NewPass@123",
  "confirmPassword": "NewPass@123"
}

Response: 200 OK
```

#### Verify Email
```
POST /auth/verify-email
Content-Type: application/json

{
  "token": "verification_token"
}

Response: 200 OK
```

#### Resend Verification Email
```
POST /auth/resend-verification-email
Authorization: Bearer {accessToken}

Response: 200 OK
```

### User Endpoints

#### Get Profile
```
GET /users/me
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "success": true,
  "statusCode": 200,
  "message": "Profile retrieved successfully",
  "data": { ... }
}
```

#### Get User by UUID
```
GET /users/:uuid

Response: 200 OK
```

#### Update Profile
```
PUT /users/me
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "fullName": "Updated Name"
}

Response: 200 OK
```

#### Delete Account
```
DELETE /users/me
Authorization: Bearer {accessToken}

Response: 200 OK
```

### Health Check
```
GET /health

Response: 200 OK
{
  "success": true,
  "statusCode": 200,
  "message": "API is healthy",
  "data": {
    "timestamp": "2024-01-01T00:00:00Z",
    "uptime": 12345
  }
}
```

## 🔐 Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

## 🧪 Testing

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage
```bash
npm test -- --coverage
```

Test coverage includes:
- User registration with validation
- User login with password verification
- Token refresh mechanism
- Protected routes with authentication
- Password reset functionality
- Forgot password flow

## 📚 API Documentation

Swagger/OpenAPI documentation is available at:
```
http://localhost:5000/api/docs
```

This interactive documentation allows you to:
- View all API endpoints
- See request/response schemas
- Try out endpoints with the Swagger UI
- View security requirements

## 🔄 Authentication Flow

1. **User Registration**
   - POST `/auth/register` with credentials
   - Password is hashed with bcrypt (12 rounds)
   - User receives access and refresh tokens
   - Verification email token is generated

2. **User Login**
   - POST `/auth/login` with email and password
   - Password is verified using bcrypt
   - Access token (15min) and refresh token (7 days) are issued
   - Last login timestamp is updated

3. **Token Refresh**
   - POST `/auth/refresh-token` with refresh token
   - New access token is generated
   - New refresh token is issued (token rotation)
   - Old refresh token is invalidated

4. **Logout**
   - POST `/auth/logout` with valid access token
   - Refresh token is invalidated and blacklisted
   - Cookies are cleared

5. **Protected Routes**
   - Include `Authorization: Bearer {accessToken}` header
   - Token is verified using JWT secret
   - User information is extracted from token

## 🛡️ Security Best Practices Implemented

1. **Password Security**
   - Bcrypt hashing with 12 salt rounds
   - Secure password requirements validation
   - No password returned in API responses

2. **Token Security**
   - JWT tokens with secure secrets
   - Separate access and refresh tokens
   - Token expiration validation
   - Token blacklisting on logout
   - HttpOnly cookies for token storage

3. **Request Security**
   - Helmet for secure HTTP headers
   - CORS protection
   - Rate limiting on auth endpoints
   - Input validation and sanitization
   - Express validator for field validation

4. **Data Security**
   - SQL injection protection via Prisma
   - No sensitive data in logs
   - Secure error messages
   - Environment variable protection

5. **Infrastructure Security**
   - Health check endpoints
   - Graceful shutdown handling
   - Database connection retry
   - Comprehensive error handling
   - Request logging and audit trails

## 📝 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `5000` |
| `DATABASE_URL` | PostgreSQL connection | `postgresql://...` |
| `JWT_ACCESS_SECRET` | Access token secret | `your_secret_key` |
| `JWT_REFRESH_SECRET` | Refresh token secret | `your_secret_key` |
| `JWT_ACCESS_EXPIRE` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRE` | Refresh token expiry | `7d` |
| `CORS_ORIGIN` | CORS allowed origin | `http://localhost:3000` |
| `LOG_LEVEL` | Logging level | `info` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` |
| `RATE_LIMIT_MAX_REQUESTS` | Rate limit max requests | `5` |

## 📊 Database Schema

### Users Table
```
- id: CUID (Primary Key)
- uuid: UUID (Unique)
- fullName: String
- email: String (Unique)
- password: String (hashed)
- role: String (default: 'user')
- isVerified: Boolean (default: false)
- verificationToken: String (nullable)
- verificationExpires: DateTime (nullable)
- refreshToken: String (nullable)
- refreshTokenExpires: DateTime (nullable)
- passwordResetToken: String (nullable)
- passwordResetExpires: DateTime (nullable)
- lastLogin: DateTime (nullable)
- isActive: Boolean (default: true)
- createdAt: DateTime (auto)
- updatedAt: DateTime (auto)
```

### Refresh Token Blacklist Table
```
- id: CUID (Primary Key)
- token: String (Unique)
- userId: String
- expiresAt: DateTime
- createdAt: DateTime (auto)
```

### Audit Log Table
```
- id: CUID (Primary Key)
- userId: String (nullable)
- action: String
- resource: String
- details: String (nullable)
- ipAddress: String (nullable)
- userAgent: String (nullable)
- createdAt: DateTime (auto)
```

## 🚀 Deployment

### Production Checklist

- [ ] Use strong JWT secrets (min 32 characters)
- [ ] Enable HTTPS/SSL
- [ ] Set `NODE_ENV=production`
- [ ] Configure proper CORS origins
- [ ] Use environment variables for secrets
- [ ] Set up database backups
- [ ] Enable rate limiting
- [ ] Configure logging and monitoring
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Use Docker for containerization
- [ ] Set up CI/CD pipeline
- [ ] Configure health checks
- [ ] Set up database indexes

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
psql -U user -d guild_auth_db

# Run migrations
npx prisma migrate dev

# Reset database (development only)
npx prisma migrate reset
```

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or use a different port
PORT=5001 npm run dev
```

### Token Issues
- Ensure JWT secrets are set in `.env`
- Check token expiration time
- Verify `Authorization` header format: `Bearer {token}`

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [JWT.io](https://jwt.io/)
- [Swagger/OpenAPI](https://swagger.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Open a Pull Request

## 📧 Support

For support, email: support@guildauth.com

---

**Built with ❤️ by your team**
