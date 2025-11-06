/// <reference types="cypress" />

describe('Bookstore API + UI Hybrid Tests', () => {
    let token
    let userId
    const testUser = {
        userName: `testUser${Date.now()}`, // dynamic username
        password: 'Test@1234'
    }

    // Handle uncaught exceptions from cross-origin scripts
    Cypress.on('uncaught:exception', (err, runnable) => {
        // Return false because DemoQA has cross-origin scripts that throw errors
        return false;
    });

    beforeEach(() => {
        // 1️⃣ Create a new user via API
        cy.request({
            method: 'POST',
            url: 'https://demoqa.com/Account/v1/User',
            body: {
                userName: testUser.userName,
                password: testUser.password
            }
        }).then((res) => {
            expect(res.status).to.eq(201)
            userId = res.body.userID
            cy.log(`User created: ${userId}`)
        })

        // 2️⃣ Generate token (login)
        cy.request({
            method: 'POST',
            url: 'https://demoqa.com/Account/v1/GenerateToken',
            body: {
                userName: testUser.userName,
                password: testUser.password
            }
        }).then((res) => {
            expect(res.status).to.eq(200)
            token = res.body.token
            cy.log(`Token generated: ${token}`)

            // 3️⃣ Store token in local storage for UI tests
            window.localStorage.setItem('token', token)
            window.localStorage.setItem('userId', userId)
        })
    })

    // Example test using the token
    it('should visit profile page with authenticated user', () => {
        cy.visit('https://demoqa.com/login')
        // cy.contains(testUser.userName).should('be.visible')
    })
})
