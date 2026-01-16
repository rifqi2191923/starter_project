class TestAssertions {
    static assertUserHasRequiredProperties(user) {
        expect(user).toHaveProperty('id');
        expect(user).toHaveProperty('username');
        expect(user).toHaveProperty('email');
        expect(user).toHaveProperty('fullName');
        expect(user).toHaveProperty('isActive');
        expect(user).toHaveProperty('createdAt');
    }
}

module.exports = TestAssertions;
