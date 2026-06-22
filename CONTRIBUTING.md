# CONTRIBUTING.md

## Getting Started

### Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/yourusername/Guild.git
   cd Guild
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment**
   ```bash
   cp .env.example .env
   ```

4. **Initialize database**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

## Development Workflow

### Code Standards

- **Language**: ES Modules (import/export)
- **Style**: Prettier for formatting
- **Linting**: ESLint for code quality
- **Testing**: Jest for unit and integration tests

### Code Style

Run formatter before committing:
```bash
npm run format
```

Run linter:
```bash
npm run lint
```

### File Organization

- **Controllers**: Handle HTTP requests/responses (thin layer)
- **Services**: Contain business logic
- **Repositories**: Handle database operations
- **Middleware**: Request/response processing
- **Utils**: Reusable utility functions
- **Validators**: Input validation rules

### Best Practices

1. **Keep Controllers Thin**
   - Only handle HTTP request/response
   - Delegate logic to services

2. **Use Service Layer**
   - All business logic goes in services
   - Services handle validation and data transformation

3. **Use Repository Pattern**
   - All database queries in repositories
   - Promotes data layer abstraction

4. **Error Handling**
   - Throw `ApiError` with proper status codes
   - Let global error handler catch and format errors

5. **Async/Await Only**
   - Never use `.then()` chains
   - Always use async/await for promises

6. **No Duplicate Code**
   - Extract common logic to utilities
   - Reuse code across controllers/services

7. **Proper HTTP Status Codes**
   - 200: OK
   - 201: Created
   - 400: Bad Request
   - 401: Unauthorized
   - 403: Forbidden
   - 404: Not Found
   - 409: Conflict
   - 429: Too Many Requests
   - 500: Server Error

## Testing

### Run Tests
```bash
npm test
```

### Test Coverage
```bash
npm test -- --coverage
```

### Test Structure
- Test files in `/tests` directory
- Follow naming: `{feature}.test.js`
- Use descriptive test names
- Test both happy path and error cases

### Writing Tests

```javascript
describe('Feature', () => {
  describe('Specific functionality', () => {
    it('should do something', async () => {
      const result = await functionUnderTest();
      expect(result).toEqual(expectedValue);
    });

    it('should handle errors', async () => {
      await expect(functionUnderTest()).rejects.toThrow();
    });
  });
});
```

## Database

### Migrations

Create a new migration:
```bash
npx prisma migrate dev --name add_feature
```

Apply migrations:
```bash
npx prisma migrate deploy
```

Reset database (development only):
```bash
npx prisma migrate reset
```

### Schema Changes

1. Modify `src/prisma/schema.prisma`
2. Run `npx prisma migrate dev --name description`
3. Review generated migration file
4. Update tests if needed

## Pull Request Process

1. Create a feature branch
   ```bash
   git checkout -b feature/your-feature
   ```

2. Make changes and commit
   ```bash
   git add .
   git commit -m "feat: add your feature"
   ```

3. Format and lint code
   ```bash
   npm run format
   npm run lint
   ```

4. Run tests
   ```bash
   npm test
   ```

5. Push and create PR
   ```bash
   git push origin feature/your-feature
   ```

### PR Requirements

- [ ] Code is formatted with Prettier
- [ ] Code passes ESLint
- [ ] All tests pass
- [ ] New features have tests
- [ ] Documentation is updated
- [ ] No sensitive data in code
- [ ] Clear commit messages

## Commit Messages

Use conventional commits:

```
feat: add new feature
fix: fix bug description
docs: update documentation
test: add tests
refactor: refactor code
chore: update dependencies
```

Example:
```
feat: implement email verification endpoint

- Add email verification token generation
- Add verification endpoint handler
- Add email verification tests
- Update API documentation
```

## Documentation

Update documentation for:
- New endpoints (README.md)
- API changes (src/docs/API.md)
- Configuration changes (.env.example)
- Architecture changes

## Security

When making security-related changes:
1. Don't commit secrets
2. Use environment variables
3. Validate all inputs
4. Use parameterized queries
5. Hash sensitive data
6. Update security documentation

## Performance

- Use database indexes appropriately
- Implement caching where needed
- Optimize database queries
- Monitor response times
- Load test before deployment

## Debugging

### Development Mode
```bash
npm run dev
```

### View Logs
```bash
tail -f logs/*.log
```

### Database Studio
```bash
npx prisma studio
```

### API Testing
Use Swagger UI at `http://localhost:5000/api/docs`

## Reporting Issues

When reporting bugs:
1. Search existing issues
2. Provide detailed description
3. Include steps to reproduce
4. Attach error logs
5. Specify environment (OS, Node version, etc.)

## Feature Requests

When requesting features:
1. Describe the use case
2. Explain expected behavior
3. Provide examples
4. Consider performance impact

## Questions?

- Check documentation in `README.md`
- Review API docs at `/api/docs`
- Check existing tests for examples
- Open a discussion issue

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Respect others' time and expertise
- Help others learn

---

Thank you for contributing! 🙌
