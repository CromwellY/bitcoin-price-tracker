let lastPrice = null;

async function fetchBitcoinPrice() {
    try {
        const response = await fetch('https://api.coindesk.com/v1/bpi/currentprice.json');
        const data = await response.json();

        const price = parseFloat(data.bpi.USD.rate.replace(/,/g, ''));
        updatePriceDisplay(price);

        return price;
    } catch (error) {
        console.error('Error fetching Bitcoin price:', error);
        document.querySelector('.price').textContent = 'Error';
    }
}

function updatePriceDisplay(price) {
    const priceElement = document.querySelector('.price');
    const changeElement = document.querySelector('.change');

    priceElement.textContent = `$${price.toLocaleString()}`;

    if (lastPrice !== null) {
        const change = price - lastPrice;
        const percentChange = ((change / lastPrice) * 100).toFixed(2);

        changeElement.textContent = `${change >= 0 ? '+' : ''}$${change.toFixed(2)} (${percentChange}%)`;
        changeElement.className = change >= 0 ? 'change positive' : 'change negative';
    }

    lastPrice = price;
}

document.addEventListener('DOMContentLoaded', function() {
    fetchBitcoinPrice();

    document.getElementById('refresh-btn').addEventListener('click', fetchBitcoinPrice);

    setInterval(fetchBitcoinPrice, 60000);
});