let lastPrice = null;
let alerts = [];
let priceHistory = [];

async function fetchBitcoinPrice() {
    try {
        const response = await fetch('https://api.coindesk.com/v1/bpi/currentprice.json');
        const data = await response.json();

        const price = parseFloat(data.bpi.USD.rate.replace(/,/g, ''));
        updatePriceDisplay(price);
        checkAlerts(price);

        return price;
    } catch (error) {
        console.error('Error fetching Bitcoin price:', error);
        document.querySelector('.price').textContent = 'Error';
    }
}

function updatePriceDisplay(price) {
    const priceElement = document.querySelector('.price');
    const changeElement = document.querySelector('.change');
    const lastUpdatedElement = document.getElementById('last-updated-time');

    priceElement.textContent = `$${price.toLocaleString()}`;

    if (lastPrice !== null) {
        const change = price - lastPrice;
        const percentChange = ((change / lastPrice) * 100).toFixed(2);

        changeElement.textContent = `${change >= 0 ? '+' : ''}$${change.toFixed(2)} (${percentChange}%)`;
        changeElement.className = change >= 0 ? 'change positive' : 'change negative';
    }

    const now = new Date();
    lastUpdatedElement.textContent = now.toLocaleTimeString();

    priceHistory.push({
        price: price,
        time: now
    });

    if (priceHistory.length > 10) {
        priceHistory.shift();
    }

    updateHistoryDisplay();
    lastPrice = price;
}

function addAlert(price) {
    const alertId = Date.now();
    alerts.push({
        id: alertId,
        price: price,
        triggered: false
    });

    updateAlertsDisplay();
    return alertId;
}

function removeAlert(alertId) {
    alerts = alerts.filter(alert => alert.id !== alertId);
    updateAlertsDisplay();
}

function checkAlerts(currentPrice) {
    alerts.forEach(alert => {
        if (!alert.triggered) {
            if ((lastPrice && lastPrice < alert.price && currentPrice >= alert.price) ||
                (lastPrice && lastPrice > alert.price && currentPrice <= alert.price)) {
                alert.triggered = true;
                triggerAlert(alert);
            }
        }
    });
    updateAlertsDisplay();
}

function triggerAlert(alert) {
    if (Notification.permission === 'granted') {
        new Notification('Bitcoin Price Alert!', {
            body: `Bitcoin has reached $${alert.price.toLocaleString()}`,
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23f7931a"><path d="M23.638 14.904c-1.602 6.43-8.113 10.34-14.542 8.736C2.67 22.05-1.244 15.525.362 9.105 1.962 2.67 8.475-1.243 14.9.358c6.43 1.605 10.342 8.115 8.738 14.546z"/></svg>'
        });
    }
}

function updateAlertsDisplay() {
    const container = document.getElementById('active-alerts');
    container.innerHTML = '';

    alerts.forEach(alert => {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert-item ${alert.triggered ? 'alert-triggered' : ''}`;
        alertDiv.innerHTML = `
            <span>$${alert.price.toLocaleString()} ${alert.triggered ? '(Triggered!)' : ''}</span>
            <button onclick="removeAlert(${alert.id})" style="background: #f44336; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">Remove</button>
        `;
        container.appendChild(alertDiv);
    });
}

function updateHistoryDisplay() {
    const container = document.getElementById('price-history');
    container.innerHTML = '';

    priceHistory.slice().reverse().forEach(entry => {
        const historyDiv = document.createElement('div');
        historyDiv.className = 'history-item';
        historyDiv.innerHTML = `
            <span class="history-price">$${entry.price.toLocaleString()}</span>
            <span class="history-time">${entry.time.toLocaleTimeString()}</span>
        `;
        container.appendChild(historyDiv);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
    }

    fetchBitcoinPrice();

    document.getElementById('refresh-btn').addEventListener('click', fetchBitcoinPrice);

    document.getElementById('set-alert-btn').addEventListener('click', function() {
        const alertPrice = parseFloat(document.getElementById('alert-price').value);
        if (alertPrice && alertPrice > 0) {
            addAlert(alertPrice);
            document.getElementById('alert-price').value = '';
        }
    });

    setInterval(fetchBitcoinPrice, 60000);
});