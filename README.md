# GIN446 Web Programming – all labs (Gaelle Makdissi & Carlo Efrem)

One Flask app that publishes every lab on a single Render address.

- GitHub: https://github.com/YOUR-USERNAME/gin446-group-NN-project
- Render: https://gin446-group-02-project-edxy.onrender.com

| Lab | Live URL | Files |
|---|---|---|
| Home (list of all labs) | `/` | `templates/home.html` |
| Lab 04 – CSS Grid | `/lab04/` | `static/lab04/` (index.html, style.css) + `ai_convo.md` |
| Lab 05 – JavaScript Quiz | `/lab05/` | `static/lab05/` |
| Lab 06 – Review Before You Submit | `/lab06/` | `static/lab06/` |
| Lab 07 – Live Quiz with fetch() | `/lab07/` | `static/lab07/` + `ai-conversations/lab07-ai-convo.pdf` |
| Lab 08 – Server-side validation | `/lab08/`, `/profile`, `/profile-validated`, `/static/bypass.html`, `POST /api/validate` | `app.py`, `validators.py`, `templates/`, `static/` + `ai-conversations/lab08-ai-convo.pdf` |

## Run locally

```
python -m venv .venv
.venv\Scripts\activate            (Windows)      source .venv/bin/activate   (macOS / Linux)
pip install -r requirements.txt
flask --app app run --debug       -> http://127.0.0.1:5000/
python test_validators.py         -> 16 of 16 tests pass
```

## Render (Web Service)

| Setting | Value |
|---|---|
| Service type | Web Service |
| Language | Python 3 |
| Branch | main |
| Root Directory | (blank) |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `gunicorn app:app` |
| Instance type | Free |

## Members and contributions

| Member | Student ID | Contribution |
|---|---|---|
| Gaelle Makdissi | 202301219 | 50% – worked on every lab together in class |
| Carlo Efrem | 202400150 | 50% – worked on every lab together in class |

We split the work equally: both members wrote, tested and debugged the code of
Labs 04 to 08 together during the lab sessions, and prepared the reports and
the deployment together.
