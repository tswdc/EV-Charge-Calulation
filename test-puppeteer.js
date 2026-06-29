const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
    try {
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        
        // Set viewport to mobile device dimension (iPhone 14 Pro: 393x852)
        await page.setViewport({ width: 393, height: 852 });
        
        const htmlPath = path.resolve(__dirname, 'index.html');
        await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle0' });
        
        const screenshotDir = path.resolve(__dirname, 'screenshots');
        if (!fs.existsSync(screenshotDir)) {
            fs.mkdirSync(screenshotDir);
        }

        // Scenario 1: Default UI State
        await page.waitForSelector('#app');
        await new Promise(r => setTimeout(r, 500)); // wait for transitions
        await page.screenshot({ path: path.join(screenshotDir, '01-default-state.png') });
        console.log('Saved screenshots/01-default-state.png');

        // Scenario 2: Normal Calculation (Rollover time)
        // Select battery model: "V+ (62.2 kWh)"
        await page.evaluate(() => {
            const buttons = Array.from(document.querySelectorAll('button'));
            const vPlusBtn = buttons.find(b => b.textContent.includes('V+ (62.2)'));
            if (vPlusBtn) vPlusBtn.click();
        });
        
        // Set Current Battery % to 20
        await page.evaluate(() => {
            const inputs = document.querySelectorAll('input[type="number"]');
            inputs[0].value = 20;
            inputs[0].dispatchEvent(new Event('input'));
        });
        
        // Set Target Battery % to 80
        await page.evaluate(() => {
            const inputs = document.querySelectorAll('input[type="number"]');
            inputs[1].value = 80;
            inputs[1].dispatchEvent(new Event('input'));
        });
        
        // Set Start Charging Time to 21:00
        await page.evaluate(() => {
            const timeInput = document.querySelector('input[type="time"]');
            timeInput.value = '21:00';
            timeInput.dispatchEvent(new Event('input'));
        });

        await new Promise(r => setTimeout(r, 500)); // wait for reactivity
        
        await page.screenshot({ path: path.join(screenshotDir, '02-calculation-result.png') });
        console.log('Saved screenshots/02-calculation-result.png');

        // Scenario 3: User Error Handling (Negative charging)
        // Set Current Battery % to 80
        await page.evaluate(() => {
            const inputs = document.querySelectorAll('input[type="number"]');
            inputs[0].value = 80;
            inputs[0].dispatchEvent(new Event('input'));
        });
        
        // Set Target Battery % to 50
        await page.evaluate(() => {
            const inputs = document.querySelectorAll('input[type="number"]');
            inputs[1].value = 50;
            inputs[1].dispatchEvent(new Event('input'));
        });

        await new Promise(r => setTimeout(r, 500)); // wait for reactivity

        await page.screenshot({ path: path.join(screenshotDir, '03-error-warning.png') });
        console.log('Saved screenshots/03-error-warning.png');

        await browser.close();
        console.log('All screenshots taken successfully.');
    } catch (e) {
        console.error('Error:', e);
        process.exit(1);
    }
})();
