// Savings calculators. The home page shows buyer cash back and seller savings;
// buyers.html shows only cash back and sellers.html only seller savings.
// Each output is filled only if its element is on the page.
(function () {
  var MIN_FEE = 5000;     // minimum brokerage fee kept on a purchase
  var BUYER_SHARE = 0.5;  // up to 50% of the buyer agent commission back
  var LIST_LOW = 0.01;    // A&C listing fee, starting at 1%
  var LIST_HIGH = 0.025;  // typical listing fee for comparison

  var priceInput = document.getElementById('price');
  if (!priceInput) return;
  var rateInput = document.getElementById('rate');

  var out = {
    rebate: document.getElementById('rebate'),
    comm: document.getElementById('comm'),
    save: document.getElementById('save'),
    fee: document.getElementById('fee'),
    feeHigh: document.getElementById('fee-high')
  };

  function fmt(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function priceValue() { return Number(priceInput.value.replace(/[^0-9]/g, '')) || 0; }
  function set(el, text) { if (el) el.textContent = text; }

  function update() {
    var price = priceValue();
    var rate = rateInput ? parseFloat(rateInput.value.replace(/[^0-9.]/g, '')) || 0 : 0;
    var comm = price * rate / 100;
    var rebate = Math.max(0, Math.min(comm * BUYER_SHARE, comm - MIN_FEE));
    var fee = price * LIST_LOW;
    var feeHigh = price * LIST_HIGH;

    set(out.rebate, fmt(rebate));
    set(out.comm, fmt(comm));
    set(out.save, fmt(feeHigh - fee));
    set(out.fee, fmt(fee));
    set(out.feeHigh, fmt(feeHigh));
  }

  priceInput.addEventListener('input', function () {
    var price = priceValue();
    priceInput.value = price ? fmt(price) : '';
    update();
  });
  if (rateInput) {
    rateInput.addEventListener('input', function () {
      rateInput.value = rateInput.value.replace(/[^0-9.]/g, '');
      update();
    });
  }

  update();
})();
