// Savings calculator: buyer cash back and seller listing-fee savings.
(function () {
  var MIN_FEE = 5000;     // minimum brokerage fee kept on a purchase
  var BUYER_SHARE = 0.5;  // up to 50% of the buyer agent commission back
  var LIST_LOW = 0.01;    // A&C listing fee, starting at 1%
  var LIST_HIGH = 0.025;  // typical listing fee for comparison

  var priceInput = document.getElementById('price');
  var rateInput = document.getElementById('rate');
  if (!priceInput || !rateInput) return;

  var out = {
    rebate: document.getElementById('rebate'),
    comm: document.getElementById('comm'),
    save: document.getElementById('save'),
    fee: document.getElementById('fee'),
    feeHigh: document.getElementById('fee-high')
  };

  function fmt(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function priceValue() { return Number(priceInput.value.replace(/[^0-9]/g, '')) || 0; }

  function update() {
    var price = priceValue();
    var rate = parseFloat(rateInput.value.replace(/[^0-9.]/g, '')) || 0;
    var comm = price * rate / 100;
    var rebate = Math.max(0, Math.min(comm * BUYER_SHARE, comm - MIN_FEE));
    var fee = price * LIST_LOW;
    var feeHigh = price * LIST_HIGH;

    out.rebate.textContent = fmt(rebate);
    out.comm.textContent = fmt(comm);
    out.save.textContent = fmt(feeHigh - fee);
    out.fee.textContent = fmt(fee);
    out.feeHigh.textContent = fmt(feeHigh);
  }

  priceInput.addEventListener('input', function () {
    var price = priceValue();
    priceInput.value = price ? fmt(price) : '';
    update();
  });
  rateInput.addEventListener('input', function () {
    rateInput.value = rateInput.value.replace(/[^0-9.]/g, '');
    update();
  });

  update();
})();
