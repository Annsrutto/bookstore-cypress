# DemoQA Bookstore - Hybrid Automation Testing

## Project Overview
This project demonstrates a hybrid automation approach combining API calls for test setup/teardown with UI automation for core test scenarios on the DemoQA Bookstore application.

## Hybrid Test Strategy

### Why Hybrid Testing?
- **Speed**: API calls for user creation/deletion are significantly faster than UI-based setup
- **Reliability**: Reduces test flakiness by ensuring clean test state through API
- **Maintainability**: Separates test data management from business logic validation
- **Efficiency**: Focus UI tests on actual user workflows, not test setup

### Test Architecture
```
1. API Setup (beforeEach) → Create user, authenticate, get token
2. UI Test Execution → Validate core user workflows
3. API Teardown (afterEach) → Delete user, clean up data
```

## API Endpoints Used

### 1. User Registration
- **Endpoint**: `POST /Account/v1/User`
- **Purpose**: Create a new test user before each test
- **Request Body**:
```json
{
  "userName": "testuser_<timestamp>",
  "password": "Test@1234"
}
```
- **Response**: User details including `userID`

### 2. User Authentication
- **Endpoint**: `POST /Account/v1/GenerateToken`
- **Purpose**: Authenticate user and obtain auth token
- **Request Body**:
```json
{
  "userName": "testuser_<timestamp>",
  "password": "Test@1234"
}
```
- **Response**: Authentication token and expiration details

### 3. User Login (Authorization)
- **Endpoint**: `POST /Account/v1/Authorized`
- **Purpose**: Verify user credentials are valid
- **Request Body**:
```json
{
  "userName": "testuser_<timestamp>",
  "password": "Test@1234"
}
```
- **Response**: Boolean indicating authorization status

### 4. Get User Books
- **Endpoint**: `GET /Account/v1/User/{UUID}`
- **Purpose**: Retrieve user's book collection
- **Headers**: Requires Bearer token
- **Response**: User details including books array

### 5. Add Book to Collection
- **Endpoint**: `POST /BookStore/v1/Books`
- **Purpose**: Add a book to user's collection
- **Headers**: Requires Bearer token
- **Request Body**:
```json
{
  "userId": "<user_uuid>",
  "collectionOfIsbns": [
    {"isbn": "<book_isbn>"}
  ]
}
```

### 6. Delete User
- **Endpoint**: `DELETE /Account/v1/User/{UUID}`
- **Purpose**: Clean up test user after test completion
- **Headers**: Requires Bearer token
- **Response**: 204 No Content on success

## Test Scenarios

### Happy Path: Add Book to Collection
**Objective**: Verify that a logged-in user can successfully add a book to their collection

**Pre-conditions (API)**:
1. Create new user via API
2. Generate authentication token
3. Authorize user session

**Test Steps (UI)**:
1. Navigate to Book Store
2. Click on a book (e.g., "Git Pocket Guide")
3. Click "Add To Your Collection" button
4. Navigate to Profile page
5. Verify book appears in collection

**Expected Result**: Book is visible in user's profile collection with correct title and author

**Post-conditions (API)**:
- Delete test user via API

### Negative Path: Add Book Without Login
**Objective**: Verify that unauthenticated users cannot add books to collection

**Pre-conditions (API)**:
- None (testing without authentication)

**Test Steps (UI)**:
1. Navigate to Book Store without logging in
2. Click on a book
3. Attempt to click "Add To Your Collection" button

**Expected Result**: Button is either disabled or clicking it shows login prompt/error

**Post-conditions (API)**:
- None required

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation
```bash
npm install cypress --save-dev
```

### Running Tests
```bash
# Open Cypress Test Runner
npx cypress open

# Run tests headlessly
npx cypress run

# Run specific test file
npx cypress run --spec "cypress/e2e/bookstore.cy.js"
```

## Project Structure
```
cypress/
├── integration/
│   └── examples/
        └──  bookStore.js        # Main test file
├── support/
│   ├── commands.js           # Custom commands
│   └── e2e.js               # Global config
└── fixtures/
    └── testdata.json         # Test data

README.md                     # This file
cypress.config.js            # Cypress configuration
```

## Key Features Implemented

### Dynamic Waits
- Using `cy.intercept()` to wait for API responses
- Explicit waits for element visibility
- Smart waiting for network requests

### Token Management
- Storing auth token in localStorage
- Automatic token injection for authenticated requests
- Session persistence across page navigations

### Test Data Management
- Dynamic user generation with timestamps
- Automatic cleanup after test execution
- Isolated test environments

## Known Issues & Limitations
- DemoQA sandbox may have rate limiting
- Some API endpoints may return 429 (Too Many Requests)
- Test user credentials are hardcoded (use environment variables in production)

## Best Practices Applied
1. **Test Isolation**: Each test creates its own user
2. **Cleanup**: Proper teardown prevents data pollution
3. **Assertions**: Multiple assertion points for reliability
4. **Error Handling**: Try-catch blocks for API cleanup
5. **Documentation**: Clear comments and README

## Future Enhancements
- Environment variable management for credentials
- Custom Cypress commands for repeated actions
- Page Object Model implementation
- Parallel test execution
- CI/CD integration (GitHub Actions, Jenkins)

## Resources
- [DemoQA Bookstore](https://demoqa.com/books)
- [API Documentation](https://demoqa.com/swagger/)
- [Cypress Documentation](https://docs.cypress.io/)