# Hemat Bensin ML

Machine Learning project by **Ahsani Taufiq Khawarizmi (23523279)**, Informatics UII.

A supervised regression model predicts a car's fuel consumption in km/L from specifications a normal user can look up (cylinders, engine size in cc, horsepower, weight in kg, brand origin). A Streamlit app turns the prediction into a fuel cost per trip, week and month using Pertamina prices. It extends the Hemat Bensin website in the parent folder, which only uses fixed km/L presets.

## Results (80 unseen test cars)

| Model | MSE | RMSE (km/L) | MAE (km/L) | R² |
| --- | --- | --- | --- | --- |
| Random Forest (tuned, final) | 2.036 | 1.427 | 1.029 | 0.791 |
| Linear Regression | 2.492 | 1.579 | 1.284 | 0.744 |
| Baseline (predict the mean) | 9.757 | 3.124 | 2.532 | −0.004 |

The final model cuts the error of the baseline by 54%. For a 15 km commute each way on 22 working days with Pertalite, its average error moves the monthly estimate by about 10%.

## Files

| File | What it is |
| --- | --- |
| `hemat_bensin_ml.ipynb` | Problem, data, pre-processing, train/test split, model comparison, tuning, evaluation and figures, with outputs saved |
| `app.py` | Streamlit app that uses the same pipeline and settings |
| `data/auto-mpg.csv` | UCI Auto MPG dataset (398 cars), copy from seaborn-data at commit `71e2436` |
| `figures/` | Figures produced by the notebook, plus a screenshot of the app |
| `requirements.txt` | Python packages |

## How to run

Python 3.10 or newer.

```bash
cd ml
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# retrain the model and refresh every output in the notebook
jupyter nbconvert --to notebook --execute --inplace hemat_bensin_ml.ipynb

# start the app, then open http://localhost:8501
streamlit run app.py
```

The notebook also runs on Google Colab: upload it and run all cells. If `data/auto-mpg.csv` is not next to it, it downloads the same pinned file from GitHub.

## Data source

Quinlan, R. (1993). Auto MPG. UCI Machine Learning Repository. https://archive.ics.uci.edu/dataset/9/auto+mpg

## Limitations

The cars were built between 1970 and 1982 and measured in the US, so estimates for modern cars come out on the low (conservative) side. Motorcycles are not in the data. A dataset of current cars sold in Indonesia, or users' own refuelling logs, would be the main improvement.
