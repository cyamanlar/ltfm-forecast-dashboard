<p align="center"><img src="docs/banner.svg" alt="LTFM Student Dashboard: Istanbul Airport daily forecast" width="100%"></p>

# LTFM Student Dashboard

**Istanbul Airport (LTFM) daily weather forecast exercise**: one HTML page, no installation.

> Read the evidence · make your own forecast · check your errors · beat persistence · report honestly.

Every day you forecast **Tmax, Tmin (°C), precipitation 09:00→09:00 (mm) and maximum sustained wind (kt)** for
tomorrow at LTFM, submit by **21:00:00 Istanbul time**, then check yesterday’s forecast against the METARs.
The page loads **live real data** and scores you against **persistence**. Nothing is invented. When a source cannot
be reached, the last real answer saved in your browser is shown, labelled with its date and time.

## Open it

* **Online:** `https://cyamanlar.github.io/ltfm-forecast-dashboard/` (after GitHub Pages is switched on).
* **Offline copy:** download `index.html` and double-click it.

Your records stay **in your own browser** (localStorage). Save a CSV backup after every forecast (tab 5). The CSV
from any earlier version can be restored.

## The five tabs

| Tab | What you do |
|---|---|
| **1 · Check yesterday** | METAR observation, your error, the persistence error, win/tie/loss, each model’s error, your learning note. |
| **2 · Read the weather** | Latest METAR decoded, TAF, all models hour by hour, reality check, model bias, **MOS (Kalman filter)**, **upper air and stability**, **analog forecast**, ensemble, maps. |
| **3 · Make a forecast** | First idea → persistence → forecast coach (Read → Check → Decide) → your four numbers → Submit (locked). |
| **4 · Review progress** | Participation (≥ 70%), MAE, bias, skill %, wins/ties/losses, best model, monthly progress, confidence test. |
| **5 · Save your report** | Reflections, AI-use log, CSV backup and restore, printable report, self-checks. |

## New in this version (December 2026)

Each new feature sits inside an existing tab, so the layout is unchanged. Tomorrow’s ready daily numbers from these
methods appear **only after you submit**, like the model numbers.

| Feature | Meteorology (textbook) | Machine learning | Where |
|---|---|---|---|
| **ECMWF AIFS** as a 7th model | Numerical weather prediction (ch. 13) | A machine-learned global forecast model, compared with the physics models every day | Every model table and chart; “Which model has been best?” |
| **MOS · Kalman filter bias** | Model Output Statistics (ch. 13) | Kalman filter = the simplest data assimilation; learns each model’s bias from the last 30 days, recent days weigh more | Tab 2 and the coach’s bias column |
| **Upper air and stability** | Air masses (ch. 9), lapse rates and inversions (ch. 3), CAPE (ch. 11) | Physical features for later models | Tab 2 and the coach (Tmax ≈ T850 + 13 °C rule, night inversion, showers vs. steady rain) |
| **Analog forecast** | Analog method (ch. 13) | k-nearest neighbours over 30 years of ERA5 days | Tab 2 |

## Everyday corner (`corner.html`)

A small "Everyday corner" button in the bottom-right corner of the dashboard opens a pop-up (also on its own at `corner.html`); the dashboard layout is unchanged. It turns the forecast into six
everyday decisions for the student's day: **what to wear (kombin)**, **dust and mask** (Copernicus air quality,
Saharan dust), **umbrella-o-meter** (how many of 5 models are wet, and “not sure” when they split), **laundry line**,
**hair forecast** and **plane-spotter's tip** (which way LTFM's take-offs head, from the wind). Each card prints its rule.
Ideas from the Climate Change AI summer school: impact-based forecasting, “question zero” (no AI is needed for simple
rules) and honest uncertainty. Drawings follow the Better Images of AI principles: people and everyday objects, no robots.
Tomorrow's corner opens only after the forecast is submitted.

The values of **MOS · Kalman median** and **Analog (ERA5 kNN)** are saved with every submission and scored like a model,
so after a few weeks the progress tab shows whether the AI model, the MOS correction or the analogs beat you, the
physics models and persistence.

## Rules built into the page

* Deadline 21:00:00 Istanbul (UTC+3) the day before; 21:00:01 is late. One locked forecast per valid date.
* Observations: highest/lowest METAR temperature and highest sustained METAR wind of the Istanbul day (gusts do not count).
  Precipitation: MGM 06–06 UTC total; 0.0 mm when no METAR in 09:00→09:00 reports precipitation. A model analysis is never an observation.
* Skill % = 100 × (1 − my MAE ÷ persistence MAE). Missing values are never zero. The four variables are never added together.
* The scores are a self-check; official results come from the instructor.

## Data sources

Iowa Environmental Mesonet (LTFM METAR archive) · Open-Meteo forecast (ECMWF IFS, ECMWF AIFS, GFS, ICON, Météo-France,
UKMO), previous-runs, ensemble and historical ERA5 APIs · MET Norway Locationforecast · NOAA Aviation Weather Center
(TAF, METAR) · MGM · ECMWF open charts (CC BY 4.0) · Windy.com. Credit every source you use.

## Folder

```
index.html          the dashboard (open this)
corner.html         the everyday corner
backups/            your CSV backups (kept on your computer, not uploaded)
eski_surumler/      earlier versions: the first HTML dashboard and the Python/Streamlit port
docs/banner.svg     picture at the top of this page
```
