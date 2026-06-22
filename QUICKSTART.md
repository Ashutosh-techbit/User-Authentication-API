# Guild Auth Backend - Quick Start Guide

## 🚀 5-Minute Setup

### Option 1: Docker (Easiest)

```bash
# Navigate to project directory
cd Guild

# Start services (builds, migrates DB, starts app)
docker-compose up -d

# View logs
docker-compose logs -f app
```

The API will be available at: `http://localhost:5000`

### Option 2: Local Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Create PostgreSQL database
createdb guild_auth_db

# Run migrations
npx prisma migrate dev

# Seed database (optional, adds test users)
npx prisma db seed

# Start development server
npm run dev
```

The API will be available at: `http://localhost:5000`

## 📖 First Steps

### 1. View API Documentation
```
http://localhost:5000/api/docs
```

This interactive Swagger UI lets you test all endpoints directly.

### 2. Register a User
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass@123",
    "confirmPassword": "SecurePass@123"
  }'
```

### 3. Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass@123"
  }'
```

### 4. Get User Profile (Protected Route)
```bash
curl -X GET http://localhost:5000/api/v1/users/me \
  -H "Authorization: Bearer {accessToken}"
```

## 🧪 Test Users (If Seeded)

```
Admin Account:
  Email:    admin@example.com
  Password: Admin@1234

Regular User:
  Email:    john@example.com
  Password: User@1234

Unverified User:
  Email:    jane@example.com
  Password: User@1234
```

## 📚 Key Files

| File | Purpose |
|------|---------|
| `.env` | Environment variables (create from `.env.example`) |
| `src/app.js` | Express app configuration |
| `src/server.js` | Server entry point |
| `src/routes/` | API route definitions |
| `src/controllers/` | Request handlers |
| `src/services/` | Business logic |
| `src/prisma/schema.prisma` | Database schema |
| `tests/` | Test files |
| `README.md` | Full documentation |

## 🔧 Common Commands

```bash
# Development
npm run dev              # Start dev server with auto-reload
npm run lint            # Run ESLint
npm run format          # Format code with Prettier

# Testing
npm test                # Run all tests
npm run test:watch      # Run tests in watch mode

# Database
npx prisma migrate dev  # Create and apply migrations
npx prisma studio      # Open visual database editor
npx prisma db seed     # Seed database with test data

# Docker
docker-compose up -d    # Start services
docker-compose down     # Stop services
docker-compose logs -f  # View logs
```

## 🛑 Troubleshooting

### Port 5000 Already in Use
```bash
# Use different port
PORT=5001 npm run dev
```

### Database Connection Error
```bash
# Verify database is running
psql -U user -d guild_auth_db

# Check DATABASE_URL in .env
# Should be: postgresql://user:password@localhost:5432/guild_auth_db
```

### Migrations Failed
```bash
# Reset database (development only)
npx prisma migrate reset

# Run migrations again
npx prisma migrate dev
```

### Docker Issues
```bash
# Stop all containers
docker-compose down

# Remove volumes
docker volume prune

# Restart
docker-compose up -d --build
```

## 📖 Full Documentation

See [README.md](./README.md) for:
- Complete API endpoint documentation
- Architecture details
- Security information
- Deployment guide
- Troubleshooting

## 🆘 Need Help?

1. **Check Swagger UI** - Test endpoints at `/api/docs`
2. **Check Logs** - View `logs/` directory
3. **Read README** - Comprehensive documentation
4. **Check Tests** - See `tests/` for usage examples
5. **Open Issue** - Create GitHub issue with details

## ✨ What's Included

✅ User Registration & Login
✅ JWT Authentication (Access + Refresh Tokens)
✅ Password Hashing (bcrypt)
✅ Password Reset & Change
✅ Email Verification
✅ Rate Limiting
✅ CORS & Security Headers
✅ Input Validation
✅ Error Handling
✅ Swagger Documentation
✅ Unit & Integration Tests
✅ Docker Support
✅ Database Migrations
✅ Logging
✅ Audit Trail

## 🎯 Next Steps

1. **Read Documentation** - [README.md](./README.md)
2. **Understand Architecture** - Review project structure
3. **Run Tests** - `npm test`
4. **Try API** - Use Swagger UI at `/api/docs`
5. **Build Features** - See [CONTRIBUTING.md](./CONTRIBUTING.md)

---

Happy coding! 🚀
