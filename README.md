# Recruitment Pipeline — Full Stack Application

Hi there! Welcome to my Recruitment Pipeline project. I built this app to help manage candidates as they move through different hiring stages, and I decided to go with a modern full-stack setup to make it as robust as possible.

---

## Architecture & Tech Stack

I broke the project down into two main pieces so they can scale and be worked on independently:

```text
recruitment-pipeline/
│
├── client/              # React Frontend Application
│   ├── src/
│   │   ├── components/  # Reusable UI components (StageColumn, CandidateCard)
│   │   ├── api.ts       # Frontend API client for fetching backend data
│   │   └── App.tsx      # Main application layout and drag-and-drop logic
│   └── package.json     # Frontend dependencies and Vite configuration
│
└── server/              # Node.js + Express Backend API
    ├── src/
    │   ├── index.ts     # Main server entry point
    │   ├── routes.ts    # REST API endpoints (GET, POST, PATCH candidates)
    │   ├── schemas.ts   # Zod validation logic for strict data integrity
    │   └── store.ts     # Data management (PostgreSQL with Memory Fallback)
    └── package.json     # Backend dependencies and Express configuration
```

1. **Client (Frontend):** This is a React 19 app powered by Vite and TypeScript. It features a fully interactive Kanban board where you can drag and drop candidates (using `@dnd-kit/core`). For styling, I went with simple CSS Modules to keep everything neat and component-scoped

2. **Server (Backend):** This is a custom Node.js and Express API, also written in TypeScript. I made sure to add strict data validation using Zod so that we don't get any messy data saved in the system.

---

## Setup Instructions

Want to run this on your own machine? It's super easy. You just need to run the frontend and backend separately.

### Prerequisites
- **Node.js** (v18 or higher)
- **npm** (v9 or higher)

### 1. Start the Backend (Server)

Open up a terminal, head into the `server` folder, and run:

```bash
cd server
npm install
npm run dev
```

> **Note:** The backend API will boot up on `http://localhost:4000`.

### 2. Start the Frontend (Client)

Leave that first terminal running, open a **second** terminal window, and head into the `client` folder:

```bash
cd client
npm install
npm run dev
```

> **Note:** The frontend will start on `http://localhost:5175`. Just open that URL in your browser and you're good to go!

---

## Assumptions and Decisions

While putting this together, I made a few deliberate choices to keep things smooth:

1. **Intelligent Storage Fallback:** I set up the backend data layer using a Factory Pattern (`buildCandidateStore`). Basically, it looks for a PostgreSQL database first. But if you're just running this locally for the first time and don't have a DB set up, it gracefully falls back to a **pre-populated In-Memory Store** with 13 sample candidates. This means the app works instantly right out of the box!

2. **Optimistic UI Updates:** Dragging and dropping should feel instant. So, when you move a card, React updates the screen immediately, and then quietly tells the API to save the change in the background. If something goes wrong with the network, it just snaps the card back.

3. **TypeScript Everywhere:** I used TypeScript across both the frontend and backend. Sharing those `Candidate` interfaces really cuts down on silly bugs and typos.

4. **No Authentication:** I left out login screens and auth to keep the focus strictly on the core Kanban pipeline logic.

5. **Clean UI:** I took a lot of inspiration from modern, clean dashboards. I focused heavily on nice spacing, soft pastel badges, and auto-generating those colorful gradients for candidate avatars so we didn't need image uploads.

---

## Live Hosting Deployment

To make it easy to share, I went ahead and deployed the app to the cloud.

**Does splitting the app up add complexity?**
It does add a tiny bit of overhead compared to jamming everything into one monolithic app. Specifically:
* **CORS (Cross-Origin Resource Sharing):** I had to configure the Render server to explicitly accept requests from the Vercel domain, otherwise browsers get mad and block the traffic.
* **Environment Variables:** The frontend on Vercel needs to be told exactly where the live Render backend is (using `VITE_API_URL`), instead of just defaulting to `localhost`.

Even with those small hurdles, keeping the frontend and backend decoupled is totally the industry standard, and it makes scaling way easier later on!

* **Client:** Hosted on **Vercel**
* **Server:** Hosted on **Render**
