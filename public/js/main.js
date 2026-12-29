var cropSelect = document.getElementById('crop-select');
var stateSelect = document.getElementById('state-select');
var yearSlider = document.getElementById('year-slider');
var yearValue = document.getElementById('year-value');
var yearMaxLabel = document.getElementById('year-max-label');
var currentYearCheck = document.getElementById('current-year-check');
var yieldSlider = document.getElementById('yield-slider');
var yieldValue = document.getElementById('yield-value');
var annualSlider = document.getElementById('annual-slider');
var annualNumber = document.getElementById('annual-number');
var monsoonSlider = document.getElementById('monsoon-slider');
var monsoonNumber = document.getElementById('monsoon-number');
var predictBtn = document.getElementById('predict-btn');
var goBackBtn = document.getElementById('go-back-btn');
var flipCard = document.getElementById('flip-card');
var frontFields = document.getElementById('front-fields');
var progressTrack = document.getElementById('progress-track');
var progressFill = document.getElementById('progress-fill');
var resultBox = document.getElementById('result-box');
var confidenceBox = document.getElementById('confidence-box');
var errorBox = document.getElementById('error-box');

function updateSliderFill(slider){
  var min = parseFloat(slider.min);
  var max = parseFloat(slider.max);
  var val = parseFloat(slider.value);
  var pct = ((val - min) / (max - min)) * 100;
  slider.style.setProperty('--fill', pct + '%');
}

var currentYearForMax = new Date().getFullYear();
yearSlider.max = currentYearForMax;
yearMaxLabel.textContent = currentYearForMax;
if (parseInt(yearSlider.value, 10) > currentYearForMax){
  yearSlider.value = currentYearForMax;
  yearValue.textContent = currentYearForMax;
}

function yieldFromSlider(rawValue){
  var t = rawValue / 1000;
  return 500 * Math.pow(t, 3);
}

function formatYield(y){
  return y.toFixed(2).replace(/\.?0+$/, '');
}

function displayedYieldValue(){
  return parseFloat(formatYield(yieldFromSlider(parseFloat(yieldSlider.value))));
}

[yearSlider, annualSlider, monsoonSlider, yieldSlider].forEach(updateSliderFill);
yieldValue.textContent = formatYield(yieldFromSlider(parseFloat(yieldSlider.value))) + ' t/ha';

yieldSlider.addEventListener('input', function(){
  yieldValue.textContent = formatYield(yieldFromSlider(parseFloat(yieldSlider.value))) + ' t/ha';
  updateSliderFill(yieldSlider);
  markModified();
});

function markModified(){
  predictBtn.classList.remove('state-success', 'state-danger');
  predictBtn.classList.add('state-modified');
  predictBtn.textContent = 'Get prediction';
  predictBtn.disabled = false;
  errorBox.style.display = 'none';
}

cropSelect.addEventListener('change', markModified);
stateSelect.addEventListener('change', markModified);

yearSlider.addEventListener('input', function(){
  yearValue.textContent = yearSlider.value;
  updateSliderFill(yearSlider);
  markModified();
});

currentYearCheck.addEventListener('change', function(){
  if (currentYearCheck.checked){
    var actualYear = new Date().getFullYear();
    yearSlider.disabled = true;
    yearValue.textContent = actualYear;
  } else {
    yearSlider.disabled = false;
    yearValue.textContent = yearSlider.value;
  }
  markModified();
});

function syncRainfall(slider, numberInput) {
  var min = parseFloat(slider.min);
  var max = parseFloat(slider.max);
  var step = parseFloat(slider.step);
  var manualValueActive = false;

  function sanitizeInput(rawValue) {
    var value = rawValue.replace(/,/g, '.').replace(/[^0-9.]/g, '');
    var firstDot = value.indexOf('.');

    if (firstDot !== -1) {
      value = value.slice(0, firstDot + 1) +
        value.slice(firstDot + 1).replace(/\./g, '');
      value = value.slice(0, firstDot + 3);
    }

    return value;
  }

  function normalizeOnBlur(rawValue) {
    if (rawValue === '') {
      manualValueActive = false;
      return String(slider.value);
    }

    var value = parseFloat(rawValue);

    if (isNaN(value)) {
      manualValueActive = false;
      return String(slider.value);
    }

    value = Math.max(min, Math.min(max, value));
    manualValueActive = true;
    return value.toFixed(2).replace(/\.?0+$/, '');
  }

  function nearestSliderValue(value) {
    var rounded = Math.round((value - min) / step) * step + min;
    return Math.max(min, Math.min(max, rounded));
  }

  slider.addEventListener('input', function() {
    manualValueActive = false;
    numberInput.value = slider.value;
    updateSliderFill(slider);
    markModified();
  });

  numberInput.addEventListener('input', function() {
    var sanitized = sanitizeInput(numberInput.value);

    if (numberInput.value !== sanitized) {
      numberInput.value = sanitized;
    }

    manualValueActive = true;
    markModified();
  });

  numberInput.addEventListener('blur', function() {
    var normalized = normalizeOnBlur(numberInput.value);
    numberInput.value = normalized;

    if (manualValueActive) {
      var value = parseFloat(normalized);

      if (!isNaN(value)) {
        slider.value = nearestSliderValue(value);
        updateSliderFill(slider);
      }
    }

    markModified();
  });

  numberInput.value = String(slider.value);
  updateSliderFill(slider);
}

syncRainfall(annualSlider, annualNumber);
syncRainfall(monsoonSlider, monsoonNumber);

function startProgress(){
  progressFill.style.width = '0%';
  var pct = 0;
  return setInterval(function(){
    pct += (92 - pct) * 0.12 + 0.3;
    if (pct > 92) pct = 92;
    progressFill.style.width = pct + '%';
  }, 90);
}

function showResult(data){
  setTimeout(function(){
    progressTrack.classList.remove('visible');

    if (data.target_prediction === 1){
      resultBox.className = 'result-box success';
      resultBox.innerHTML = '<strong>High production forecasted</strong><br>This year\'s yield has a chance to be higher than historical mean for this crop.';
    } else {
      resultBox.className = 'result-box danger';
      resultBox.innerHTML = '<strong>Low production forecasted</strong><br>This year\'s yield has a chance to be lower than historical mean for this crop.';
    }
    confidenceBox.textContent = 'Confidence: ' + data.confidence;

    flipCard.classList.add('flipped');

  }, 250);
}

function showError(message){
  progressTrack.classList.remove('visible');
  frontFields.classList.remove('processing');
  predictBtn.disabled = false;
  predictBtn.classList.add('state-modified');
  errorBox.textContent = message;
  errorBox.style.display = 'block';
}

predictBtn.addEventListener('click', function(){
  if (predictBtn.disabled) return;

  errorBox.style.display = 'none';
  predictBtn.disabled = true;
  frontFields.classList.add('processing');
  progressTrack.classList.add('visible');

  var payload = {
    crop: cropSelect.value,
    state: stateSelect.value,
    year: currentYearCheck.checked ? new Date().getFullYear() : parseInt(yearSlider.value, 10),
    annualRainfall: parseFloat(annualNumber.value),
    monsoonRainfall: parseFloat(monsoonNumber.value),
    previousYearYield: displayedYieldValue()
  };

  var progressTimer = startProgress();

  fetch('api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(function(res){
      if (!res.ok){
        return res.json().catch(function(){ return {}; }).then(function(body){
          throw new Error(body.error || ('Request failed with status ' + res.status));
        });
      }
      return res.json();
    })
    .then(function(data){
      clearInterval(progressTimer);
      progressFill.style.width = '100%';
      showResult(data);
    })
    .catch(function(err){
      clearInterval(progressTimer);
      showError(err.message || 'Something went wrong while running the prediction.');
    });
});

goBackBtn.addEventListener('click', function(){
  flipCard.classList.remove('flipped');

  predictBtn.disabled = true;
  predictBtn.classList.remove('state-modified', 'state-success', 'state-danger');
  predictBtn.textContent = 'Get prediction';
  progressTrack.classList.remove('visible');
  progressFill.style.width = '0%';

  setTimeout(function(){
    frontFields.classList.remove('processing');
  }, 450);
});
