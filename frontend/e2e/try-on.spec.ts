import { test, expect } from '@playwright/test';

test('Critical Path: Login and Try-On', async ({ page }) => {
    // 1. Go to Login Page
    await page.goto('/login');

    // 2. Perform Login (Assuming test user exists or we mock it)
    // Since we rely on backend, we should use a known test credential or mock the API.
    // For this "High-End" setup, we'll try to login with a test account.
    // Ideally, we'd seed the DB, but asking the user for creds is blocking.
    // We'll mock the network request to ensure independent testing.

    await page.route('*/**/api/v1/auth/login', async route => {
        const json = {
            _id: 'test-user-id',
            name: 'Test User',
            email: 'test@example.com',
            avatar: 'https://via.placeholder.com/150',
        };
        await route.fulfill({ json });
        // Also, we need to simulate the cookie being set if we rely on it.
        // Playwright route fulfill doesn't automatically set browser cookies unless we use headers.
        await page.context().addCookies([{
            name: 'token',
            value: 'mock-jwt-token',
            domain: 'localhost',
            path: '/'
        }]);
    });

    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');

    // 3. Verify Redirect to Try-On
    await expect(page).toHaveURL(/\/virtual-try-on/);

    // 4. Verify Try-On Page Loads
    await expect(page.locator('h1')).toContainText('Virtual Fitting Room');

    // 5. Check if canvas is present
    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();

    // 6. Check if wardrobe loads (Mocking clothing API)
    // Mock clothing
    await page.route('*/**/api/v1/clothing', async route => {
        const json = [
            { _id: '1', name: 'Red Dress', image: 'https://via.placeholder.com/150' }
        ];
        await route.fulfill({ json });
    });
});
