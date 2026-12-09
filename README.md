# FreshDirect frontend demo

A responsive React + Vite frontend prototype for the IT473 direct-to-customer food distributor scenario.

## Included
- Product catalog with category filters and search
- Shopping cart with quantity controls
- Checkout form for delivery or pickup preferences
- Date, time-slot and special-instruction fields
- Session-only order history and demo tracking timeline
- Responsive desktop and mobile layouts

## Requirements
- Node.js 20.19+ or 22.12+
- Visual Studio Code
- Git and a GitHub account (for Azure Static Web Apps CI/CD)

## Run locally
1. Open this folder in Visual Studio Code.
2. Open Terminal > New Terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the localhost URL printed in the terminal (usually http://localhost:5173).

## Production build
Run `npm run build`. Vite writes the deployable website to `dist/`.

## Deploy to Azure Static Web Apps
1. Push this project to a GitHub repository.
2. In the Azure portal, select **Create a resource** and search for **Static Web Apps**.
3. Create a Static Web App. Choose your subscription/resource group, name, hosting plan, and region.
4. Under deployment details, choose **GitHub**, authorize access, then select your organization, repository, and branch (usually `main`).
5. For build details use:
   - Build Preset: **Custom**
   - App location: `/`
   - API location: leave blank
   - Output location: `dist`
6. Select **Review + create**, then **Create**. Azure adds a GitHub Actions workflow to the repository.
7. Open the repository's **Actions** tab and wait for the workflow to complete successfully.
8. Open the Static Web App's URL from the Azure portal. The frontend is now live.
9. For future updates, commit and push changes to the connected branch. GitHub Actions will rebuild and redeploy automatically.

## Important prototype limitations
This is a frontend-only demonstration. Cart and order history are held in browser memory and reset when the page is refreshed. The checkout creates a demo order only; it does not charge a payment method or send an order to a warehouse. Product data and stock counts are sample values. No live ERP, WMS, TMS, CRM, route optimization, authentication, or payment provider is connected.

## Suggested next development phase
Add a secure backend/API, persistent database, customer authentication, payment provider, inventory synchronization, ERP/WMS/TMS integration, live shipment tracking, server-side validation, monitoring, and automated tests before production use.
# freshdirect-frontend
