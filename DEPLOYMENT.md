# FreshDirect Linux deployment: React + Nginx + FastAPI + systemd

This package prepares the React frontend and deployment configuration. It does not install software or change a remote Linux server. Run the commands below on your Ubuntu/Debian server with sudo access.

## Architecture

- Nginx listens on public HTTP/HTTPS and serves `/var/www/freshdirect/frontend/dist`.
- Nginx proxies `/api/` to `http://127.0.0.1:8000` without stripping the `/api` prefix.
- Uvicorn/FastAPI binds only to `127.0.0.1:8000`.
- systemd runs FastAPI as the dedicated unprivileged `freshdirect-api` user.

## 1. Build React under `frontend/`

From the repository root (the folder containing `frontend/`):

```bash
cd frontend
npm install
# Production uses same-origin /api requests through Nginx.
# Leave VITE_API_BASE_URL unset/empty for production.
npm run build
```

The production output is `frontend/dist/`.

Deploy the built files:

```bash
sudo install -d -o www-data -g www-data /var/www/freshdirect/frontend
sudo rsync -a --delete dist/ /var/www/freshdirect/frontend/dist/
sudo chown -R www-data:www-data /var/www/freshdirect/frontend
```

## 2. Prepare the backend service account and files

Assumption to verify: the FastAPI project is located at `/opt/freshdirect/backend`, has a Python virtual environment at `/opt/freshdirect/backend/.venv`, and exports the ASGI app as `app` from `main.py` (`main:app`). Adjust these paths/module names in the service file if your repository differs.

```bash
sudo useradd --system --home /opt/freshdirect --shell /usr/sbin/nologin freshdirect-api
sudo install -d -o freshdirect-api -g freshdirect-api -m 0750 /opt/freshdirect/backend
sudo install -d -o freshdirect-api -g freshdirect-api -m 0750 /var/log/freshdirect
```

Copy your FastAPI backend code into `/opt/freshdirect/backend`, then create its virtual environment and install its requirements as the service account (adapt `requirements.txt` if your project uses another dependency file):

```bash
sudo -u freshdirect-api python3 -m venv /opt/freshdirect/backend/.venv
sudo -u freshdirect-api /opt/freshdirect/backend/.venv/bin/pip install --upgrade pip
sudo -u freshdirect-api /opt/freshdirect/backend/.venv/bin/pip install -r /opt/freshdirect/backend/requirements.txt
```

Create environment configuration if needed:

```bash
sudo install -d -m 0750 -o root -g freshdirect-api /etc/freshdirect
sudo install -m 0640 -o root -g freshdirect-api deploy/api.env.example /etc/freshdirect/api.env
sudo nano /etc/freshdirect/api.env
```

Do not put production secrets in source control.

## 3. Install and start the systemd service

Copy the service file:

```bash
sudo cp deploy/systemd/freshdirect-api.service /etc/systemd/system/freshdirect-api.service
sudo systemctl daemon-reload
sudo systemctl enable --now freshdirect-api
```

Required verification commands:

```bash
sudo systemctl status freshdirect-api --no-pager
sudo journalctl -u freshdirect-api -n 100 --no-pager
sudo journalctl -u freshdirect-api -f
```

Check the local API directly on the server:

```bash
curl -i http://127.0.0.1:8000/api/products
```

If this fails, inspect the journal. Common causes include an incorrect `main:app` import path, missing Python dependencies, incorrect file permissions, or missing environment variables.

## 4. Configure Nginx

Install Nginx if required, then copy the site configuration:

```bash
sudo apt-get update
sudo apt-get install -y nginx
sudo cp deploy/nginx/freshdirect.conf /etc/nginx/sites-available/freshdirect
sudo ln -sfn /etc/nginx/sites-available/freshdirect /etc/nginx/sites-enabled/freshdirect
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx
```

If the default Nginx site conflicts with this server block, disable it:

```bash
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

For a public production deployment, replace `server_name _;` with your DNS hostname and configure HTTPS (for example, using Certbot).

## 5. Verify the complete path

Run on the server:

```bash
# FastAPI directly on loopback
curl -i http://127.0.0.1:8000/api/products

# Same API through Nginx
curl -i http://127.0.0.1/api/products

# React entry point through Nginx
curl -I http://127.0.0.1/

# Service and reverse proxy logs
sudo systemctl status freshdirect-api nginx --no-pager
sudo journalctl -u freshdirect-api -n 100 --no-pager
sudo tail -n 100 /var/log/nginx/access.log /var/log/nginx/error.log
```

Then open `http://YOUR_SERVER_IP/` in a browser. The product page should load the 12 products from `/api/products`. In browser DevTools → Network, verify `/api/products` returns HTTP 200 and the Console has no uncaught errors.

## Notes / scope

- The frontend expects `/api/products` to return a JSON array of product objects with `product_id`, `name`, `category`, `unit`, `price`, and `quantity` fields.
- `emoji`, `color`, and `tag` are presentation metadata kept in the React frontend and matched by `product_id`.
- The checkout in this React prototype is still a demo; it does not submit orders or payments to FastAPI.
- Ensure your FastAPI app has a route at `/api/products`. The Nginx config intentionally preserves the `/api/` prefix.
- Restrict inbound firewall access to required public ports (typically 80/443); do not expose port 8000.
