# API Documentation

This directory contains API documentation and reference materials.

## Files

- `swagger.js` - Auto-generated OpenAPI/Swagger specification

## Accessing Documentation

Once the server is running, visit:

```
http://localhost:5000/api/docs
```

This provides an interactive interface to:
- View all available endpoints
- See request/response schemas
- Test API endpoints
- View authentication requirements

## API Versioning

Current API Version: `v1`

Base URL: `http://localhost:5000/api/v1`

## Authentication

All protected endpoints require:
- Authorization header: `Bearer {accessToken}`
- Or: `accessToken` cookie

## Response Format

### Success Response
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success message",
  "data": {}
}
```

### Error Response
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email"
    }
  ],
  "data": null
}
```

## HTTP Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

Authentication endpoints are rate limited to:
- 5 requests per 15 minutes
- Returns `429 Too Many Requests` when exceeded

## Pagination

Endpoints that support pagination accept:
- `page` (default: 1)
- `limit` (default: 10, max: 100)

Response includes pagination metadata:
```json
{
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10,
  "hasNextPage": true,
  "hasPrevPage": false
}
```

## Error Handling

The API uses descriptive error messages:
- Invalid input validation
- Missing required fields
- Duplicate entries
- Resource not found
- Authentication failures
- Authorization failures

All errors are returned with appropriate HTTP status codes and detailed messages.
