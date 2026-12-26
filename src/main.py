import sys, json, asyncio, pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel
from src import __config__ as cfg
from src.run import predict


class PredictionInput(BaseModel):
    state: str
    crop: str
    year: int
    annualRainfall: float
    monsoonRainfall: float
    previousYearYield: float


def build_df(state, crop, year, annual_rainfall, monsoon_rainfall, previous_year_yield) -> pd.DataFrame:
    features = cfg._features
    return pd.DataFrame([{
        features[0]: state.lower(),
        features[1]: crop.capitalize(),
        features[2]: year,
        features[3]: annual_rainfall,
        features[4]: monsoon_rainfall,
        features[5]: previous_year_yield,
    }])

app = FastAPI()

semaphore = asyncio.Semaphore(4)


@app.post("/predict")
async def get_prediction(data: PredictionInput) -> dict[str, int | str]:
    df = build_df(
        data.state,
        data.crop,
        data.year,
        data.annualRainfall,
        data.monsoonRainfall,
        data.previousYearYield,
    )
    async with semaphore:
        return await asyncio.to_thread(predict, df)

""" only for testing """
def main() -> dict[str, int | str]:
    df = build_df(
        sys.argv[1],
        sys.argv[2],
        int(sys.argv[3]),
        int(sys.argv[4]),
        int(sys.argv[5]),
        float(sys.argv[6])
    )
    result = predict(df)
    print(result)




if __name__ == "__main__":
    if len(sys.argv) == 7:
        main()
        sys.exit(0)
    else:
        sys.exit(1)
