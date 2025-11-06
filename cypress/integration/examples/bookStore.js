/// <reference types="cypress" />

describe('DemoQA Bookstore - Hybrid API + UI Tests', () => {
    let testUser = {
        userName: '',
        password: 'Test@1234',
        userId: '',
        token: ''
    };

    const API_BASE_URL = 'https://demoqa.com';

    // Handle uncaught exceptions from cross-origin scripts
    Cypress.on('uncaught:exception', (err, runnable) => {
        // Return false to prevent the error from failing the test
        // This is necessary because DemoQA has cross-origin scripts that throw errors
        return false;
    });

    beforeEach('Setup: Create user and authenticate via API', () => {
        // Generate unique username with timestamp
        testUser.userName = `testuser_${Date.now()}`;

        // 1. Register new user
        cy.request({
            method: 'POST',
            url: `${API_BASE_URL}/Account/v1/User`,
            body: {
                userName: testUser.userName,
                password: testUser.password
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(201);
            testUser.userId = response.body.userID;
            cy.log(`User created: ${testUser.userName}`);
            cy.log(`User ID: ${testUser.userId}`);

            // 2. Generate authentication token
            return cy.request({
                method: 'POST',
                url: `${API_BASE_URL}/Account/v1/GenerateToken`,
                body: {
                    userName: testUser.userName,
                    password: testUser.password
                }
            });
        }).then((tokenResponse) => {
            expect(tokenResponse.status).to.eq(200);
            expect(tokenResponse.body.status).to.eq('Success');
            testUser.token = tokenResponse.body.token;
            cy.log(`Token generated successfully`);

            // 3. Set token and user info in localStorage for UI session
            cy.visit('https://demoqa.com/books');
            cy.window().then((win) => {
                win.localStorage.setItem('token', testUser.token);
                win.localStorage.setItem('userName', testUser.userName);
                win.localStorage.setItem('userID', testUser.userId);
                win.localStorage.setItem('expires', tokenResponse.body.expires);
            });

            cy.log(`API Setup Complete - User ready for UI testing`);
        });
    });

    describe('Happy Path Tests', () => {
        it('Should successfully add a book to user collection', () => {
            // Intercept the API call to add book
            cy.intercept('POST', '**/BookStore/v1/Books').as('addBook');

            // Reload to ensure localStorage is applied
            cy.reload();
            cy.wait(2000); // Wait for page to fully load

            // Wait for page to load - use a more reliable selector
            cy.get('.main-header', { timeout: 10000 }).should('be.visible');

            // Navigate directly to book details page to avoid search issues
            // Using Git Pocket Guide ISBN: 9781449325862
            cy.visit('https://demoqa.com/books?book=9781449325862');
            cy.wait(2000);

            // Verify we're on the book details page
            cy.get('#title-wrapper', { timeout: 10000 }).should('be.visible');
            cy.get('#userName-value', { timeout: 5000 }).should('be.visible');

            cy.log(`On book details page`);

            // Click "Add To Your Collection" button
            cy.get('#addNewRecordButton', { timeout: 10000 })
                .should('be.visible')
                .should('not.be.disabled')
                .click();

            // Wait for the API call to complete
            cy.wait('@addBook', { timeout: 10000 }).then((interception) => {
                cy.log(`API Response Status: ${interception.response.statusCode}`);
                // API might return 201 (created) or 200 (OK)
                expect(interception.response.statusCode).to.be.oneOf([200, 201]);
            });

            // Wait for any alert to appear and be dismissed
            cy.wait(2000);

            // Navigate to profile page to verify book was added
            cy.visit('https://demoqa.com/profile');
            cy.wait(2000);

            cy.get('#userName-value', { timeout: 10000 }).should('contain', testUser.userName);
            cy.log(`On profile page for user: ${testUser.userName}`);

            // Verify the book appears in the collection
            cy.get('.rt-tbody', { timeout: 10000 }).should('be.visible');

            // Check if book table has content (not the "No rows found" message)
            cy.get('.rt-tbody').then($tbody => {
                const text = $tbody.text();
                if (text.includes('No rows found')) {
                    cy.log('No books found in collection - this might be a timing issue');
                    // Try reloading the profile page
                    cy.reload();
                    cy.wait(2000);
                }
            });

            // Verify book appears with more flexible matching
            cy.get('.rt-tbody', { timeout: 10000 })
                .should('be.visible')
                .and('not.contain', 'No rows found');

            cy.contains('Git Pocket Guide', { timeout: 5000 }).should('be.visible');

            // Additional assertions
            cy.get('.rt-tbody .rt-tr-group').should('have.length.at.least', 1);

            cy.log('✅ Test Passed: Book successfully added to collection and verified in profile');
        });

        it('Should display book details correctly before adding', () => {
            cy.reload();
            cy.wait(2000);

            // Navigate directly to book details
            cy.visit('https://demoqa.com/books?book=9781449325862');
            cy.wait(2000);

            // Verify book details are displayed
            cy.get('#title-wrapper', { timeout: 10000 }).should('be.visible');
            cy.get('#userName-value').should('contain', testUser.userName);
            cy.get('#ISBN-wrapper').should('be.visible');

            // Verify book information
            cy.contains('Git Pocket Guide').should('be.visible');
            cy.contains('Richard E. Silverman').should('be.visible');

            // Verify add button is present
            cy.get('#addNewRecordButton').should('be.visible');

            cy.log('✅ Test Passed: Book details displayed correctly');
        });
    });
});
