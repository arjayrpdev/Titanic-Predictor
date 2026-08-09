# backend/app.py

from pydantic import BaseModel
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import pandas as pd

# 1. Define the request schema first
class Passenger(BaseModel):
    pclass: int
    sex: str
    age: float
    sibsp: int
    parch: int
    fare: float
    embarked: str

# 2. Create the app and load the model
app = FastAPI()
model = joblib.load("model.pkl")

# 3. Allow your frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 4. Preprocessing function
def preprocess(passenger: Passenger) -> pd.DataFrame:
    df = pd.DataFrame([{
        "Pclass": passenger.pclass,
        "Sex": 0 if passenger.sex == "male" else 1,
        "Age": passenger.age,
        "SibSp": passenger.sibsp,
        "Parch": passenger.parch,
        "Fare": passenger.fare,
        "Embarked_Q": 1 if passenger.embarked == "Q" else 0,
        "Embarked_S": 1 if passenger.embarked == "S" else 0,
    }])

    df["FamilySize"] = df["SibSp"] + df["Parch"] + 1
    df["IsAlone"] = (df["FamilySize"] == 1).astype(int)

    return df

# 5. The prediction endpoint
@app.post("/predict")
def predict(passenger: Passenger):
    X = preprocess(passenger)
    prediction = model.predict(X)[0]
    probability = model.predict_proba(X)[0][1]

    return {
        "survived": bool(prediction),
        "probability": round(float(probability), 3)
    }