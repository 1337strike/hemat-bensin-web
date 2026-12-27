"""Hemat Bensin ML - Streamlit app.

Predicts a car's fuel consumption (km/L) from its specifications with the
Random Forest model from hemat_bensin_ml.ipynb, then turns it into a fuel
cost per trip, week and month using Pertamina prices.

Run:  streamlit run app.py
"""
from pathlib import Path

import pandas as pd
import streamlit as st
from sklearn.compose import make_column_transformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

DATA_URL = ("https://raw.githubusercontent.com/mwaskom/seaborn-data/"
            "71e2436a092d714350de0fc409ca8a8714e7e78f/mpg.csv")
LOCAL = Path(__file__).parent / "data" / "auto-mpg.csv"

NUMERIC = ["cylinders", "engine_cc", "horsepower", "weight_kg"]
CATEGORICAL = ["origin"]
FEATURES = NUMERIC + CATEGORICAL
WEEKS_PER_MONTH = 52 / 12
LABELS = {"cylinders": "cylinders", "engine_cc": "engine size",
          "horsepower": "horsepower", "weight_kg": "weight"}

# Pertamina petrol prices, Java region, October 2026 (same as the Hemat Bensin website).
FUELS = {
    "Pertalite": 10_000,
    "Pertamax": 15_950,
    "Pertamax Green 95": 19_150,
    "Pertamax Turbo": 19_600,
}
ORIGINS = {"Japan (Toyota, Honda, Suzuki, ...)": "japan",
           "Europe (VW, BMW, Mercedes, ...)": "europe",
           "USA (Ford, Chevrolet, ...)": "usa"}


def load_data() -> pd.DataFrame:
    df = pd.read_csv(LOCAL if LOCAL.exists() else DATA_URL)
    df["km_per_l"] = df["mpg"] * 0.425144
    df["engine_cc"] = df["displacement"] * 16.387064
    df["weight_kg"] = df["weight"] * 0.45359237
    return df


@st.cache_resource
def train_model():
    """Same pipeline, split and tuned hyperparameters as the notebook."""
    df = load_data()
    X, y = df[FEATURES], df["km_per_l"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    pre = make_column_transformer(
        (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), NUMERIC),
        (OneHotEncoder(handle_unknown="ignore"), CATEGORICAL),
    )
    model = make_pipeline(pre, RandomForestRegressor(n_estimators=300, max_depth=10,
                                                     min_samples_leaf=1, random_state=42))
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    metrics = {"RMSE": root_mean_squared_error(y_test, pred),
               "MAE": mean_absolute_error(y_test, pred),
               "R2": r2_score(y_test, pred)}
    ranges = X_train[NUMERIC].agg(["min", "max"])
    return model, metrics, ranges


def rupiah(x: float) -> str:
    return "Rp" + f"{round(x):,}".replace(",", ".")


st.set_page_config(page_title="Hemat Bensin ML", page_icon="⛽", layout="centered")
st.title("⛽ Hemat Bensin ML")
st.caption("Predict how many km per litre a car does, and what it will cost you each month.")

model, metrics, ranges = train_model()

st.subheader("1. Car specifications")
c1, c2 = st.columns(2)
cylinders = c1.selectbox("Cylinders", [3, 4, 5, 6, 8], index=1)
engine_cc = c2.number_input("Engine size (cc)", 600, 8000, 1500, step=100)
horsepower = c1.number_input("Horsepower (hp)", 40, 400, 100, step=5)
weight_kg = c2.number_input("Weight (kg)", 600, 3000, 1100, step=50)
origin_label = st.selectbox("Brand origin", list(ORIGINS))

st.subheader("2. Your driving")
c3, c4 = st.columns(2)
distance = c3.number_input("Distance one way (km)", 1.0, 500.0, 15.0, step=1.0)
trips = c4.number_input("Trips per week", 1, 21, 5)
round_trip = st.checkbox("Round trip (go and come back)", value=True)
fuel = c3.selectbox("Fuel", list(FUELS))
price = c4.number_input("Price per litre (Rp)", 1_000, 50_000, FUELS[fuel], step=50,
                        help="Default: Pertamina Java price, October 2026. Change it if the price has changed.")

car = pd.DataFrame([{"cylinders": cylinders, "engine_cc": engine_cc, "horsepower": horsepower,
                     "weight_kg": weight_kg, "origin": ORIGINS[origin_label]}])
km_per_l = float(model.predict(car[FEATURES])[0])

km_trip = distance * (2 if round_trip else 1)
cost_trip = km_trip / km_per_l * price
cost_week = cost_trip * trips
cost_month = cost_week * WEEKS_PER_MONTH
low = km_trip / (km_per_l + metrics["MAE"]) * price * trips * WEEKS_PER_MONTH
high = km_trip / max(km_per_l - metrics["MAE"], 1) * price * trips * WEEKS_PER_MONTH

st.subheader("3. Result")
m1, m2, m3 = st.columns(3)
m1.metric("Predicted consumption", f"{km_per_l:.1f} km/L")
m2.metric("Cost per week", rupiah(cost_week))
m3.metric("Cost per month", rupiah(cost_month))
st.write(f"One trip is **{km_trip:.0f} km** and uses about **{km_trip / km_per_l:.2f} L** "
         f"({rupiah(cost_trip)}). Given the model's average error (±{metrics['MAE']:.1f} km/L), "
         f"the monthly cost is likely between **{rupiah(low)}** and **{rupiah(high)}**.")

outside = [f for f in NUMERIC if not ranges.loc["min", f] <= car[f].iloc[0] <= ranges.loc["max", f]]
if outside:
    st.warning("These inputs are outside the range the model was trained on, so treat the result "
               f"with care: {', '.join(LABELS[f] for f in outside)}.")

with st.expander("About the model"):
    st.markdown(
        f"""
- **Algorithm:** Random Forest regression (scikit-learn), 300 trees, max depth 10.
- **Data:** UCI Auto MPG, 398 cars (1970 to 1982), 80/20 train/test split.
- **Test-set performance:** RMSE {metrics['RMSE']:.2f} km/L, MAE {metrics['MAE']:.2f} km/L, R² {metrics['R2']:.2f}.
- **Limitations:** the cars are older than today's, so results for new cars are on the conservative side.
  Motorcycles are not covered.
"""
    )
