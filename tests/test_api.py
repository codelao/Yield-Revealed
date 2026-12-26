import requests


_endpoint = "http://127.0.0.1:3000/api/predict"

def test_low_prediction():
    r = requests.post(_endpoint, json={
        "state": "nagaland", 
        "crop": "wheat", 
        "year": 2004,
        "annualRainfall": 2353.7, 
        "monsoonRainfall": 1643.2, 
        "previousYearYield": 1.95,
    })
    code = r.status_code
    response = r.json()
    assert code == 200
    assert str(response) == "{'target_prediction': 0, 'confidence': '86%'}"

def test_high_prediction():
    r = requests.post(_endpoint, json={
        "state": "rajasthan", 
        "crop": "rice", 
        "year": 2012,
        "annualRainfall": 510.45, 
        "monsoonRainfall": 491.15, 
        "previousYearYield": 1.89,
    })
    code = r.status_code
    response = r.json()
    assert code == 200
    assert str(response) == "{'target_prediction': 1, 'confidence': '99%'}"

def test_high_prediction2():
    r = requests.post(_endpoint, json={
        "state": "odisha", 
        "crop": "groundnut", 
        "year": 2011,
        "annualRainfall": 1346.2, 
        "monsoonRainfall": 1167.0, 
        "previousYearYield": 1.18,
    })
    code = r.status_code
    response = r.json()
    assert code == 200
    assert str(response) == "{'target_prediction': 1, 'confidence': '97%'}"
