# MarketRemix API Documentation

This document provides comprehensive documentation for the MarketRemix API endpoints.

## Base URL

All API endpoints are relative to the base URL of your deployment:

```
https://marketremix.com/api
```

## Authentication

Most API endpoints require authentication. Authentication is handled through Farcaster authentication and wallet connection.

## Error Handling

All API endpoints return standard HTTP status codes:

- `200 OK`: Request successful
- `400 Bad Request`: Invalid request parameters
- `401 Unauthorized`: Authentication required
- `402 Payment Required`: Payment needed for this operation
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

Error responses include a JSON body with an error message:

```json
{
  "error": "Error message",
  "data": { /* Additional error data */ }
}
```

## API Endpoints

### Authentication

#### Farcaster Authentication

```
POST /auth/farcaster
```

Authenticate a user with Farcaster.

**Request Body:**

```json
{
  "message": "Farcaster message object",
  "signature": "Signature string"
}
```

**Response:**

```json
{
  "userId": "user_1234567890",
  "farcasterId": "123456",
  "email": "user@example.com",
  "paymentHistory": [],
  "createdAt": "2023-01-01T00:00:00.000Z",
  "isNewUser": false
}
```

### Users

#### Get All Users

```
GET /users
```

Get all users or search by Farcaster ID.

**Query Parameters:**

- `farcasterId` (optional): Farcaster ID to search for

**Response:**

```json
[
  {
    "userId": "user_1234567890",
    "farcasterId": "123456",
    "email": "user@example.com",
    "paymentHistory": [],
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
]
```

#### Create User

```
POST /users
```

Create a new user.

**Request Body:**

```json
{
  "farcasterId": "123456",
  "email": "user@example.com"
}
```

**Response:**

```json
{
  "userId": "user_1234567890",
  "farcasterId": "123456",
  "email": "user@example.com"
}
```

#### Update User

```
PATCH /users
```

Update user data.

**Request Body:**

```json
{
  "userId": "user_1234567890",
  "updates": {
    "email": "newemail@example.com"
  }
}
```

**Response:**

```json
{
  "success": true
}
```

#### Get User by ID

```
GET /users/{userId}
```

Get a user by ID.

**Response:**

```json
{
  "userId": "user_1234567890",
  "farcasterId": "123456",
  "email": "user@example.com",
  "paymentHistory": [],
  "createdAt": "2023-01-01T00:00:00.000Z"
}
```

#### Delete User

```
DELETE /users/{userId}
```

Delete a user.

**Response:**

```json
{
  "success": true
}
```

### Projects

#### Get All Projects

```
GET /projects
```

Get all projects for a user.

**Query Parameters:**

- `userId` (required): User ID to get projects for

**Response:**

```json
[
  {
    "projectId": "project_1234567890",
    "userId": "user_1234567890",
    "ideaName": "My Project",
    "validationData": { /* Validation data */ },
    "showcaseUrl": "https://marketremix.com/showcase/project_1234567890",
    "businessModelComponents": [],
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
]
```

#### Create Project

```
POST /projects
```

Create a new project.

**Request Body:**

```json
{
  "userId": "user_1234567890",
  "ideaName": "My Project",
  "templateId": "interview"
}
```

**Response:**

```json
{
  "projectId": "project_1234567890",
  "userId": "user_1234567890",
  "ideaName": "My Project",
  "validationData": { /* Template schema */ },
  "createdAt": "2023-01-01T00:00:00.000Z"
}
```

#### Update Project

```
PATCH /projects
```

Update project data.

**Request Body:**

```json
{
  "projectId": "project_1234567890",
  "updates": {
    "ideaName": "Updated Project Name",
    "validationData": { /* Updated validation data */ }
  }
}
```

**Response:**

```json
{
  "success": true
}
```

#### Get Project by ID

```
GET /projects/{projectId}
```

Get a project by ID.

**Response:**

```json
{
  "projectId": "project_1234567890",
  "userId": "user_1234567890",
  "ideaName": "My Project",
  "validationData": { /* Validation data */ },
  "showcaseUrl": "https://marketremix.com/showcase/project_1234567890",
  "businessModelComponents": [],
  "createdAt": "2023-01-01T00:00:00.000Z"
}
```

#### Delete Project

```
DELETE /projects/{projectId}
```

Delete a project.

**Response:**

```json
{
  "success": true
}
```

### Templates

#### Get All Templates

```
GET /templates
```

Get all validation templates.

**Response:**

```json
[
  {
    "templateId": "interview",
    "name": "User Interview Summary",
    "sections": ["Key Insights", "Quotes", "Pain Points"],
    "schema": {
      "keyInsights": "",
      "quotes": "",
      "painPoints": ""
    }
  }
]
```

#### Create Template

```
POST /templates
```

Create a new validation template.

**Request Body:**

```json
{
  "name": "Custom Template",
  "sections": ["Section 1", "Section 2", "Section 3"],
  "schema": {
    "section1": "",
    "section2": "",
    "section3": ""
  }
}
```

**Response:**

```json
{
  "templateId": "template_1234567890",
  "name": "Custom Template",
  "sections": ["Section 1", "Section 2", "Section 3"],
  "schema": {
    "section1": "",
    "section2": "",
    "section3": ""
  }
}
```

### Components

#### Get All Components

```
GET /components
```

Get all business model components or filter by type.

**Query Parameters:**

- `type` (optional): Component type to filter by (pricing, onboarding, monetization)

**Response:**

```json
[
  {
    "componentId": "pricing1",
    "name": "Basic Pricing Tiers",
    "type": "pricing",
    "description": "Freemium with upgrades",
    "usageExamples": "SaaS apps",
    "metaData": {
      "premium": true
    }
  }
]
```

#### Create Component

```
POST /components
```

Create a new business model component.

**Request Body:**

```json
{
  "name": "Custom Component",
  "type": "pricing",
  "description": "A custom pricing model",
  "usageExamples": "E-commerce",
  "metaData": {
    "premium": false
  }
}
```

**Response:**

```json
{
  "componentId": "component_1234567890",
  "name": "Custom Component",
  "type": "pricing",
  "description": "A custom pricing model",
  "usageExamples": "E-commerce",
  "metaData": {
    "premium": false
  }
}
```

### A/B Tests

#### Get All A/B Tests

```
GET /abtests
```

Get all A/B tests for a project.

**Query Parameters:**

- `projectId` (required): Project ID to get tests for

**Response:**

```json
[
  {
    "testId": "abtest_1234567890",
    "projectId": "project_1234567890",
    "name": "Value Proposition Test",
    "type": "text",
    "variations": ["Variation A", "Variation B"],
    "results": [
      {
        "variation": "Variation A",
        "impressions": 10,
        "conversions": 2
      },
      {
        "variation": "Variation B",
        "impressions": 10,
        "conversions": 3
      }
    ],
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
]
```

#### Create A/B Test

```
POST /abtests
```

Create a new A/B test.

**Request Body:**

```json
{
  "projectId": "project_1234567890",
  "name": "Value Proposition Test",
  "variations": ["Variation A", "Variation B"],
  "type": "text"
}
```

**Response:**

```json
{
  "testId": "abtest_1234567890",
  "projectId": "project_1234567890",
  "name": "Value Proposition Test",
  "type": "text",
  "variations": ["Variation A", "Variation B"],
  "results": [
    {
      "variation": "Variation A",
      "impressions": 0,
      "conversions": 0
    },
    {
      "variation": "Variation B",
      "impressions": 0,
      "conversions": 0
    }
  ]
}
```

#### Update A/B Test Results

```
PATCH /abtests
```

Update A/B test results.

**Request Body:**

```json
{
  "testId": "abtest_1234567890",
  "variationIndex": 0,
  "eventType": "impression"
}
```

**Response:**

```json
{
  "testId": "abtest_1234567890",
  "results": [
    {
      "variation": "Variation A",
      "impressions": 1,
      "conversions": 0
    },
    {
      "variation": "Variation B",
      "impressions": 0,
      "conversions": 0
    }
  ]
}
```

### Showcase

#### Get Showcase

```
GET /showcase
```

Get showcase data for a project.

**Query Parameters:**

- `projectId` (required): Project ID to get showcase for

**Response:**

```json
{
  "projectId": "project_1234567890",
  "ideaName": "My Project",
  "showcaseUrl": "https://marketremix.com/showcase/project_1234567890",
  "metrics": {
    "targetAudience": "Small business owners",
    "problemSeverity": "High",
    "willingnessToPay": "Medium"
  },
  "highlights": [
    "Key insight 1",
    "Key insight 2"
  ],
  "generatedAt": "2023-01-01T00:00:00.000Z",
  "generated": true
}
```

#### Generate Showcase

```
POST /showcase
```

Generate a showcase for a project.

**Request Body:**

```json
{
  "projectId": "project_1234567890",
  "paymentVerified": true
}
```

**Response:**

```json
{
  "projectId": "project_1234567890",
  "showcaseUrl": "https://marketremix.com/showcase/project_1234567890",
  "metrics": {
    "targetAudience": "Small business owners",
    "problemSeverity": "High",
    "willingnessToPay": "Medium"
  },
  "highlights": [
    "Key insight 1",
    "Key insight 2"
  ],
  "generatedAt": "2023-01-01T00:00:00.000Z"
}
```

### Payments

#### Record Payment

```
POST /payments
```

Record a payment transaction.

**Request Body:**

```json
{
  "userId": "user_1234567890",
  "amount": "10",
  "itemType": "component",
  "itemId": "component_1234567890",
  "transactionHash": "0x1234567890abcdef"
}
```

**Response:**

```json
{
  "paymentId": "payment_1234567890",
  "userId": "user_1234567890",
  "amount": "10",
  "itemType": "component",
  "itemId": "component_1234567890",
  "transactionHash": "0x1234567890abcdef",
  "timestamp": "2023-01-01T00:00:00.000Z",
  "status": "completed",
  "receipt": "https://marketremix.com/receipts/payment_1234567890"
}
```

#### Get Payment History

```
GET /payments
```

Get payment history for a user.

**Query Parameters:**

- `userId` (required): User ID to get payments for

**Response:**

```json
[
  {
    "paymentId": "payment_1234567890",
    "amount": "10",
    "itemType": "component",
    "itemId": "component_1234567890",
    "timestamp": "2023-01-01T00:00:00.000Z"
  }
]
```

## Blockchain Integration

MarketRemix integrates with the Base blockchain for payments. The following contracts are used:

### Showcase Payment Contract

- **Address**: `0x1234567890123456789012345678901234567890`
- **Value**: 0.005 ETH (~$5)
- **Chain ID**: 8453 (Base)

### Component Payment Contract

- **Address**: `0x1234567890123456789012345678901234567890`
- **Value**: 0.01 ETH (~$10)
- **Chain ID**: 8453 (Base)

## Data Models

### User Entity

```json
{
  "userId": "user_1234567890",
  "farcasterId": "123456",
  "email": "user@example.com",
  "paymentHistory": [
    {
      "paymentId": "payment_1234567890",
      "amount": "10",
      "itemType": "component",
      "itemId": "component_1234567890",
      "timestamp": "2023-01-01T00:00:00.000Z"
    }
  ],
  "createdAt": "2023-01-01T00:00:00.000Z"
}
```

### Project Entity

```json
{
  "projectId": "project_1234567890",
  "userId": "user_1234567890",
  "ideaName": "My Project",
  "validationData": {
    "keyInsights": "Key insight text",
    "quotes": "User quotes",
    "painPoints": "Pain points description"
  },
  "showcaseUrl": "https://marketremix.com/showcase/project_1234567890",
  "businessModelComponents": [
    {
      "componentId": "pricing1",
      "name": "Basic Pricing Tiers",
      "type": "pricing",
      "description": "Freemium with upgrades"
    }
  ],
  "createdAt": "2023-01-01T00:00:00.000Z"
}
```

### ValidationTemplate Entity

```json
{
  "templateId": "interview",
  "name": "User Interview Summary",
  "sections": ["Key Insights", "Quotes", "Pain Points"],
  "schema": {
    "keyInsights": "",
    "quotes": "",
    "painPoints": ""
  }
}
```

### BusinessModelComponent Entity

```json
{
  "componentId": "pricing1",
  "name": "Basic Pricing Tiers",
  "type": "pricing",
  "description": "Freemium with upgrades",
  "usageExamples": "SaaS apps",
  "metaData": {
    "premium": true
  }
}
```

