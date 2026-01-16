class TestDataFactory {
    static createValidUserData(overrides = {}) {
        return {
            username: 'testuser',
            email: 'test@example.com',
            fullName: 'Test User',
            ...overrides
        };
    }
}

module.exports = TestDataFactory;
