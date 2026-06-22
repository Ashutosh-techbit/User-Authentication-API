# Deployment Guide

This guide covers deploying the Guild Auth Backend to production environments.

## Pre-Deployment Checklist

### Security
- [ ] Change all JWT secrets to strong values (min 32 characters)
- [ ] Use HTTPS/SSL certificates
- [ ] Set `NODE_ENV=production`
- [ ] Verify all sensitive data is in environment variables
- [ ] Configure proper CORS origins
- [ ] Review and test rate limiting rules
- [ ] Enable security headers (Helmet)
- [ ] Review database credentials

### Infrastructure
- [ ] PostgreSQL database is backed up
- [ ] Configure database replication
- [ ] Set up monitoring and alerting
- [ ] Configure logging aggregation
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Enable database connection pooling
- [ ] Configure auto-scaling if applicable
- [ ] Set up health check monitoring

### Code
- [ ] All tests pass: `npm test`
- [ ] Code is linted: `npm run lint`
- [ ] No console.log statements
- [ ] No TODO comments in code
- [ ] Environment variables documented
- [ ] Dependencies are up to date
- [ ] Security vulnerabilities checked: `npm audit`

## Deployment Methods

### 1. Docker Deployment (Recommended)

#### Build Docker Image
```bash
docker build -t guild-auth:latest .
```

#### Push to Registry
```bash
docker tag guild-auth:latest your-registry/guild-auth:latest
docker push your-registry/guild-auth:latest
```

#### Run Container
```bash
docker run -d \
  --name guild-auth \
  -p 5000:5000 \
  -e NODE_ENV=production \
  -e DATABASE_URL=postgresql://user:pass@host:5432/db \
  -e JWT_ACCESS_SECRET=your_secret_key \
  -e JWT_REFRESH_SECRET=your_secret_key \
  -e CORS_ORIGIN=https://yourdomain.com \
  your-registry/guild-auth:latest
```

#### Using Docker Compose
```bash
# Update docker-compose.yml for production
docker-compose -f docker-compose.prod.yml up -d
```

### 2. Kubernetes Deployment

Create `k8s-deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: guild-auth
  labels:
    app: guild-auth
spec:
  replicas: 3
  selector:
    matchLabels:
      app: guild-auth
  template:
    metadata:
      labels:
        app: guild-auth
    spec:
      containers:
      - name: guild-auth
        image: your-registry/guild-auth:latest
        ports:
        - containerPort: 5000
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: guild-secrets
              key: database-url
        - name: JWT_ACCESS_SECRET
          valueFrom:
            secretKeyRef:
              name: guild-secrets
              key: jwt-access-secret
        - name: JWT_REFRESH_SECRET
          valueFrom:
            secretKeyRef:
              name: guild-secrets
              key: jwt-refresh-secret
        livenessProbe:
          httpGet:
            path: /api/v1/health
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/v1/health
            port: 5000
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: guild-auth-service
spec:
  type: LoadBalancer
  ports:
  - port: 80
    targetPort: 5000
    protocol: TCP
  selector:
    app: guild-auth
```

Deploy:
```bash
kubectl apply -f k8s-deployment.yaml
```

### 3. Heroku Deployment

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create guild-auth

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:standard-0

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_ACCESS_SECRET=your_secret_key
heroku config:set JWT_REFRESH_SECRET=your_secret_key
heroku config:set CORS_ORIGIN=https://yourdomain.com

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### 4. AWS EC2 Deployment

```bash
# SSH into instance
ssh -i your-key.pem ubuntu@your-instance-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL client
sudo apt install postgresql-client

# Clone repository
git clone your-repo-url
cd Guild

# Install dependencies
npm install --production

# Setup environment
cp .env.example .env
nano .env  # Edit with production values

# Install PM2 for process management
sudo npm install -g pm2

# Start application
pm2 start src/server.js --name "guild-auth"
pm2 startup
pm2 save

# Setup Nginx reverse proxy
sudo apt install nginx
# Configure Nginx to proxy to localhost:5000
```

### 5. DigitalOcean App Platform

```bash
# Create app.yaml
cat > app.yaml << EOF
name: guild-auth
services:
- name: guild-auth
  github:
    repo: your-username/guild
    branch: main
  build_command: npm install && npx prisma migrate deploy
  run_command: npm start
  health_check:
    http_path: /api/v1/health
  env:
  - key: NODE_ENV
    value: production
  - key: DATABASE_URL
    value: ${db.connection_string}
  - key: JWT_ACCESS_SECRET
    scope: RUN_AND_BUILD_TIME
    value: ${jwt_access_secret}
  - key: JWT_REFRESH_SECRET
    scope: RUN_AND_BUILD_TIME
    value: ${jwt_refresh_secret}
  http_port: 5000

databases:
- name: guild-db
  engine: PG
  version: '14'
  production: true
EOF

# Deploy
doctl apps create --spec app.yaml
```

## Post-Deployment

### 1. Verify Deployment
```bash
# Check health endpoint
curl https://your-api-domain.com/api/v1/health

# Check API docs
https://your-api-domain.com/api/docs

# Test registration
curl -X POST https://your-api-domain.com/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "password": "Test@1234",
    "confirmPassword": "Test@1234"
  }'
```

### 2. Set Up Monitoring

Install APM agent (New Relic example):
```bash
npm install newrelic
```

Add to top of `src/server.js`:
```javascript
require('newrelic');
```

### 3. Set Up Logging

Configure centralized logging (ELK stack, Datadog, etc.):
- Ship logs from `logs/` directory
- Monitor error logs
- Set up alerts for critical errors

### 4. Set Up Backups

Database backups:
```bash
# Automated daily backups
0 2 * * * pg_dump -U user -d guild_auth_db | gzip > /backups/guild_$(date +\%Y\%m\%d).sql.gz
```

### 5. Configure CDN

For static assets and API responses:
- CloudFlare for DDoS protection
- AWS CloudFront for caching
- Enable compression
- Set appropriate cache headers

### 6. SSL/TLS Certificate

Use Let's Encrypt:
```bash
certbot certonly --standalone -d your-domain.com
```

Or use managed certificates:
- AWS Certificate Manager
- Heroku managed SSL
- DigitalOcean managed SSL

## Production Environment Variables

```env
NODE_ENV=production
PORT=5000

# Database (use connection pooling)
DATABASE_URL=postgresql://user:pass@host:5432/db

# JWT Secrets (strong, random strings)
JWT_ACCESS_SECRET=generate_32_char_random_string
JWT_REFRESH_SECRET=generate_32_char_random_string
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# CORS
CORS_ORIGIN=https://your-frontend-domain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=5

# Logging
LOG_LEVEL=info

# Optional: Email service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SENDER_EMAIL=noreply@your-domain.com
```

## Monitoring & Alerting

### Key Metrics to Monitor
- API response time
- Error rate (4xx, 5xx)
- Database connection pool usage
- Memory usage
- CPU usage
- Request rate
- Failed login attempts
- Token refresh rate

### Setup Alerts For
- High error rate (> 1%)
- High response time (> 500ms)
- Database connection failures
- Out of memory errors
- Unusual login patterns

## Scaling

### Horizontal Scaling
- Deploy multiple instances
- Use load balancer (nginx, HAProxy, AWS ALB)
- Configure session affinity if needed
- Scale database independently

### Database Optimization
- Add indexes for frequently queried fields
- Enable query caching
- Configure connection pooling
- Monitor slow queries
- Regular VACUUM and ANALYZE

### Caching Strategy
- Cache user profiles (Redis)
- Cache authentication tokens
- Cache frequently accessed data
- Set appropriate TTL values

## CI/CD Pipeline Example (GitHub Actions)

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '20'
      - run: npm install
      - run: npm run lint
      - run: npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to production
        env:
          DEPLOY_KEY: ${{ secrets.DEPLOY_KEY }}
        run: |
          # Your deployment script here
```

## Rollback Procedure

If deployment fails:

```bash
# Docker
docker stop guild-auth
docker run -d --name guild-auth -p 5000:5000 \
  your-registry/guild-auth:previous-version

# Kubernetes
kubectl rollout undo deployment/guild-auth

# Heroku
heroku releases
heroku rollback v123

# Git/Manual
git revert <commit-hash>
npm install
npx prisma migrate deploy
npm start
```

## Maintenance

### Regular Tasks
- **Daily**: Check error logs, monitor metrics
- **Weekly**: Review slow queries, update dependencies
- **Monthly**: Database optimization, capacity planning
- **Quarterly**: Security audit, load testing
- **Annually**: Major version upgrades, disaster recovery drill

### Updates
```bash
# Check for vulnerabilities
npm audit

# Update dependencies
npm update

# Update Node.js version
nvm install lts
nvm use lts

# Test updates locally
npm test

# Deploy updates
git push main
```

## Support & Troubleshooting

See [README.md](./README.md) troubleshooting section for common issues.

---

For questions or issues during deployment, refer to the main documentation.
