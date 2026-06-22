# Troubleshooting Guide

## Common Issues and Solutions

### Installation & Setup Issues

#### Issue: `npm install` fails

**Error**: `ERESOLVE unable to resolve dependency tree`

**Solution**:
```bash
# Use legacy peer deps flag
npm install --legacy-peer-deps

# Or upgrade npm
npm install -g npm@latest
npm install
```

#### Issue: PostgreSQL connection refused

**Error**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Cause**: PostgreSQL is not running

**Solution**:
```bash
# macOS (Homebrew)
brew services start postgresql

# Linux (Ubuntu)
sudo service postgresql start

# Windows
# Check Services > PostgreSQL
# Or use pgAdmin to start the service

# Verify connection
psql -U user -d guild_auth_db
```

#### Issue: Database doesn't exist

**Error**: `FATAL: database "guild_auth_db" does not exist`

**Solution**:
```bash
# Create database
createdb guild_auth_db

# Or via psql
psql -U postgres
CREATE DATABASE guild_auth_db;
```

#### Issue: Wrong DATABASE_URL format

**Error**: Various connection errors

**Solution**: Verify `.env` file has correct format:
```env
# Correct format
DATABASE_URL=postgresql://user:password@localhost:5432/guild_auth_db

# NOT:
DATABASE_URL=postgresql://user:password@localhost:5432/guild_auth_db/
DATABASE_URL=postgres://...  # Use postgresql:// not postgres://
```

### Port & Server Issues

#### Issue: Port 5000 already in use

**Error**: `Error: listen EADDRINUSE: address already in use :::5000`

**Solution**:
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>

# Or use different port
PORT=5001 npm run dev
```

#### Issue: Server won't start

**Error**: Various startup errors

**Solution**:
```bash
# Check Node.js version (needs v18+)
node --version

# Check all dependencies are installed
npm install

# Check .env file exists
cat .env

# Start with verbose logging
DEBUG=* npm run dev
```

### Database Issues

#### Issue: Prisma migrations fail

**Error**: `Migration failed to apply`

**Solution**:
```bash
# Check migration status
npx prisma migrate status

# Reset database (development only!)
npx prisma migrate reset

# Run migrations again
npx prisma migrate dev

# If still failing, check Prisma syntax
npx prisma db push
```

#### Issue: Prisma client not generated

**Error**: `Can't find Prisma Client package`

**Solution**:
```bash
# Generate Prisma client
npx prisma generate

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Try again
npx prisma generate
```

#### Issue: Database is locked

**Error**: `database is locked`

**Solution**:
```bash
# Kill existing connections
pkill -f postgres

# Start PostgreSQL fresh
# On macOS:
brew services restart postgresql

# Retry
npx prisma migrate dev
```

#### Issue: Can't seed database

**Error**: `Cannot find module` or `ENOENT`

**Solution**:
```bash
# Make sure file exists
ls prisma/seed.js

# Run with proper Node version
node --version  # Should be v18+

# Run seed directly
node prisma/seed.js

# Or through npm
npm run prisma:seed
```

### Authentication Issues

#### Issue: JWT token verification fails

**Error**: `Invalid token` or `Token expired`

**Solution**:
```bash
# Check JWT_ACCESS_SECRET is set in .env
cat .env | grep JWT_ACCESS_SECRET

# Make sure secret is strong (32+ chars)
# Verify token format in Authorization header
Authorization: Bearer {token}

# Check token expiry
# Access tokens: 15 minutes
# Refresh tokens: 7 days
```

#### Issue: Login returns 401 Unauthorized

**Error**: `Invalid email or password`

**Possible causes**:
1. User doesn't exist - create with registration
2. Password is wrong - check password requirements
3. Email is case-sensitive - verify exact email

**Solution**:
```bash
# Register new user
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "password": "Test@1234",
    "confirmPassword": "Test@1234"
  }'

# Then login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@1234"
  }'
```

#### Issue: Refresh token returns 401

**Error**: `Invalid refresh token` or `Token expired`

**Solution**:
```bash
# Check token hasn't been blacklisted
# Logout invalidates tokens

# Try with new refresh token
# Make sure to use the latest token from last login

# Check token format in Authorization header or cookies
```

#### Issue: Protected routes return 401

**Error**: `No token provided` or `Unauthorized`

**Solution**:
```bash
# Check Authorization header is present
curl -X GET http://localhost:5000/api/v1/users/me \
  -H "Authorization: Bearer {accessToken}"

# OR use cookies if HttpOnly
curl -X GET http://localhost:5000/api/v1/users/me \
  -H "Cookie: accessToken={token}" \
  -H "Content-Type: application/json"

# Make sure access token is valid (not expired)
```

### Validation Issues

#### Issue: Registration returns 400 Bad Request

**Error**: `Validation failed`

**Causes**:
- Full name too short (min 2 chars)
- Invalid email format
- Password doesn't meet requirements
- Passwords don't match

**Password requirements**:
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (@$!%*?&)

**Example valid password**: `SecurePass@123`

**Solution**:
```bash
# Use valid password
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass@123",
    "confirmPassword": "SecurePass@123"
  }'
```

#### Issue: Email already registered

**Error**: `409 Conflict: Email already registered`

**Solution**:
```bash
# Use different email
# Or delete account and re-register

# Check if user exists
curl -X GET "http://localhost:5000/api/v1/users/some-uuid"
```

### Rate Limiting Issues

#### Issue: Too many requests error

**Error**: `429 Too Many Requests`

**Cause**: Rate limit exceeded

**Auth rate limits**:
- 5 requests per 15 minutes
- Applies to: /auth/register, /auth/login, /auth/forgot-password

**Solution**:
```bash
# Wait 15 minutes for limit to reset
# Or disable rate limiting in development

# In .env set:
RATE_LIMIT_WINDOW_MS=0
RATE_LIMIT_MAX_REQUESTS=9999

# For testing only!
```

### Docker Issues

#### Issue: Docker Compose won't start

**Error**: Various container errors

**Solution**:
```bash
# Check Docker is running
docker ps

# View logs
docker-compose logs app
docker-compose logs postgres

# Rebuild containers
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

#### Issue: Postgres container won't connect

**Error**: `connection refused`

**Solution**:
```bash
# Check Postgres is healthy
docker-compose ps
# Status should be "healthy"

# View Postgres logs
docker-compose logs postgres

# Restart Postgres
docker-compose restart postgres

# Wait for health check
sleep 10
docker-compose logs postgres
```

#### Issue: Node app crashes in Docker

**Error**: Container exits immediately

**Solution**:
```bash
# View logs
docker-compose logs app

# Check environment variables
docker-compose exec app env | grep DATABASE_URL

# Rebuild with verbose output
docker-compose build --no-cache

# Start with logs
docker-compose up (without -d flag)
```

### Testing Issues

#### Issue: Tests fail

**Error**: `FAIL tests/auth.test.js`

**Solution**:
```bash
# Check database is running
npm run dev  # In another terminal

# Or set test database
export DATABASE_URL="postgresql://user:password@localhost:5432/guild_test_db"

# Run tests again
npm test

# Run specific test
npm test -- tests/auth.test.js

# Run with verbose output
npm test -- --verbose
```

#### Issue: Jest timeout

**Error**: `Jest did not exit one second after the test run`

**Solution**:
```bash
# Increase Jest timeout in jest.config.js
jest.setTimeout(30000);

# Or per test
it('should do something', async () => {
  jest.setTimeout(30000);
  // test code
});
```

### Code Quality Issues

#### Issue: ESLint errors

**Error**: `ESLint errors in src/`

**Solution**:
```bash
# Run linter with auto-fix
npm run lint

# Check specific file
npx eslint src/app.js
```

#### Issue: Prettier formatting conflicts

**Error**: Code style mismatches

**Solution**:
```bash
# Format all files
npm run format

# Format specific file
npx prettier --write src/file.js

# Check without modifying
npx prettier --check src/
```

### Environment Issues

#### Issue: Environment variables not loading

**Error**: `undefined` or `Cannot read property`

**Cause**: `.env` file missing or not loaded

**Solution**:
```bash
# Create .env from template
cp .env.example .env

# Verify variables are set
cat .env

# Restart server to reload
npm run dev

# Check variables are loaded
node -e "require('dotenv').config(); console.log(process.env.DATABASE_URL)"
```

#### Issue: Wrong environment variables

**Error**: Wrong values, secrets exposed, etc.

**Solution**:
```bash
# Verify .env file
cat .env

# Common issues:
# - DATABASE_URL not set → app can't connect
# - JWT_ACCESS_SECRET too short → token generation fails
# - CORS_ORIGIN wrong → frontend requests blocked

# Update variables
nano .env

# Restart
npm run dev
```

### API Response Issues

#### Issue: Unexpected response format

**Error**: JSON parse errors or missing fields

**Solution**:
```bash
# Check response format
curl -v http://localhost:5000/api/v1/health

# Should be:
# {
#   "success": true,
#   "statusCode": 200,
#   "message": "...",
#   "data": {...}
# }

# Verify global error handler is set up
# Check ApiResponse utility is used everywhere
```

#### Issue: CORS errors in browser

**Error**: `Access to XMLHttpRequest blocked by CORS`

**Solution**:
```bash
# Set correct CORS_ORIGIN in .env
CORS_ORIGIN=http://localhost:3000

# Or allow all origins (development only)
CORS_ORIGIN=*

# Restart server
npm run dev

# Verify headers are sent
curl -i http://localhost:5000/api/v1/health
# Look for: Access-Control-Allow-Origin
```

### Logging Issues

#### Issue: No logs showing

**Error**: Silent operation, can't debug

**Solution**:
```bash
# Set log level
export LOG_LEVEL=debug

# Check logs directory
ls -la logs/

# View logs
tail -f logs/info.log
tail -f logs/error.log

# Or view console output directly
npm run dev
```

#### Issue: Too many logs

**Error**: Logs are too verbose

**Solution**:
```bash
# Set appropriate log level in .env
LOG_LEVEL=warn  # or error

# Restart
npm run dev

# Or disable Morgan logging in development
# Edit src/app.js
```

## Getting Help

### Resources
1. **README.md** - Comprehensive documentation
2. **QUICKSTART.md** - Setup guide
3. **Swagger UI** - Interactive API testing at `/api/docs`
4. **Test files** - Usage examples
5. **src/docs/API.md** - API reference

### Debug Steps
1. Check `.env` file is correct
2. Verify database connection
3. Check server logs
4. Test endpoint with cURL
5. Use Swagger UI for testing
6. Run tests to verify functionality

### Common Commands for Debugging

```bash
# Check Node version
node --version

# Check npm version
npm --version

# Check PostgreSQL status
psql -U user -d guild_auth_db -c "SELECT 1"

# Test API endpoint
curl http://localhost:5000/api/v1/health

# View server logs
tail -f logs/*.log

# Check port usage
lsof -i :5000

# Run specific test
npm test -- --testNamePattern="register"

# Database health
npx prisma db execute --stdin < "SELECT 1"
```

---

## Still Having Issues?

1. Check all documentation files
2. Review test files for examples
3. Check GitHub Issues
4. Review server logs
5. Verify environment configuration
6. Test with cURL before browser
7. Check API documentation at `/api/docs`

**Most issues are environment or configuration related. Start by verifying `.env` file!**
