# VideoTube

A full-stack video sharing platform (YouTube-style) built with the **MERN stack**. Users can register, upload videos, watch and like them, comment, subscribe to channels, build playlists, post short text updates ("tweets"), and track their channel performance from a dashboard.

> **Problem it solves:** gives creators one place to publish video content and build an audience, and gives viewers a simple way to discover, react to, and organise videos.

---

## Features

**Accounts and authentication**
- Register with avatar and optional cover image (uploaded to Cloudinary)
- Login / logout with JWT access and refresh tokens stored in httpOnly cookies
- Automatic token refresh on the frontend when the access token expires
- Update profile details, avatar, cover image, and change password
- Public channel pages (subscriber count, subscribed-to count, subscription status)
- Watch history

**Videos**
- Upload a video and thumbnail
- View, edit (title, description, thumbnail), delete
- Publish / unpublish toggle

**Social**
- Comments on videos (add, edit, delete)
- Likes on videos, comments and tweets (toggle)
- Subscribe / unsubscribe to channels, list subscribers and subscriptions
- Tweets: short text posts (create, edit, delete)

**Organisation**
- Playlists: create, edit, delete, add and remove videos

**Creator dashboard**
- Channel stats (videos, views, subscribers, likes) and a list of the creator's videos

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express 4 |
| Frontend | React 19, Vite, React Router, Tailwind CSS |
| Auth | JWT (access + refresh), bcrypt, cookie-parser |
| File storage | Multer (temporary upload) + Cloudinary |
| Dev tooling | Nodemon, Prettier, ESLint |

---

## Architecture

```
React (Vite)  ──HTTP/JSON + cookies──▶  Express API  ──Mongoose──▶  MongoDB
   pages/                                routes/                      collections
   components/                           middlewares/ (auth, multer)
   context/ (auth state)                 controllers/ (business logic)
   services/api.js (fetch + refresh)     models/ (schemas)
                                         utils/ (ApiError, ApiResponse, asyncHandler, cloudinary)
```

**Request flow:** a React page calls `api()` in `services/api.js` → the request hits an Express route → `verifyJWT` middleware checks the access token → the controller validates input and talks to Mongoose models → the controller returns a consistent `ApiResponse`, or throws an `ApiError` that is handled centrally.

**Project structure**

```
.
├── BackendStartReal/
│   ├── src/
│   │   ├── controllers/    # request handling and business logic
│   │   ├── routes/         # URL to controller mapping
│   │   ├── models/         # Mongoose schemas (User, Video, Comment, Like, Playlist, Subscription, Tweet)
│   │   ├── middlewares/    # auth.middleware.js, multer.middleware.js
│   │   ├── utils/          # ApiError, ApiResponse, asyncHandler, cloudinary
│   │   ├── db/             # MongoDB connection
│   │   ├── app.js          # Express app, middleware and route registration
│   │   └── index.js        # entry point
│   ├── public/temp/        # temporary upload folder used by multer
│   └── .env.sample
├── YoutubeFrontend/
│   └── src/
│       ├── pages/          # Home, Video, Upload, Profile, Channel, Playlists, Dashboard, ...
│       ├── components/     # VideoCard, CommentSection, SubscribeButton
│       ├── context/        # AuthContext
│       └── services/       # api.js (fetch wrapper with token refresh)
└── README.md
```

**Data model (MongoDB collections):** `User`, `Video`, `Comment`, `Like`, `Playlist`, `Subscription`, `Tweet`. Videos, comments, tweets and playlists reference their `owner` (a `User`); likes reference a video, comment or tweet plus the user who liked it; subscriptions link a `subscriber` to a `channel` (both users).

---

## Setup and Installation

### Prerequisites
- Node.js 18+ and npm
- A MongoDB database (local, or a free MongoDB Atlas cluster)
- A free [Cloudinary](https://cloudinary.com) account (for avatar, thumbnail and video uploads)

### 1. Clone

```bash
git clone https://github.com/dattatri54/Video-Tube.git
cd Video-Tube
```

### 2. Backend

```bash
cd BackendStartReal
npm install
cp .env.sample .env      # then fill in your own values
```

Environment variables (`BackendStartReal/.env`):

```env
PORT=8000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net
DB_NAME=videotube
CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=<long random string>
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=<another long random string>
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=<your cloud name>
CLOUDINARY_API_KEY=<your api key>
CLOUDINARY_API_SECRET=<your api secret>
```

Make sure the folder `BackendStartReal/public/temp` exists (it is kept in git with a `.gitkeep`). Multer saves uploads there before they are sent to Cloudinary.

### 3. Frontend

```bash
cd ../YoutubeFrontend
npm install
```

The frontend talks to the API at `http://localhost:8000/api/v1` (see `src/services/api.js`). **[Update this line if you moved the URL into a `VITE_API_URL` variable.]**

---

## Running the Application

Open two terminals.

```bash
# Terminal 1: backend  (http://localhost:8000)
cd BackendStartReal
npm run dev

# Terminal 2: frontend  (http://localhost:5173)
cd YoutubeFrontend
npm run dev
```

Open http://localhost:5173, register an account (an avatar image is required), and start using the app. Check the API is up at `http://localhost:8000/api/v1/healthcheck`.

---

## API Overview

Base URL: `http://localhost:8000/api/v1`. Every route except register, login, refresh-token and healthcheck requires a valid access token (httpOnly cookie, or an `Authorization: Bearer <token>` header).

Responses use one shape: `{ statusCode, data, message, success }`.

### Users: `/users`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register (multipart: `avatar`, optional `coverImage`) |
| POST | `/login` | Log in with username or email |
| POST | `/logout` | Log out and clear cookies |
| POST | `/refresh-token` | Issue a new access token |
| POST | `/change-password` | Change current password |
| GET | `/current-user` | Get the logged-in user |
| PATCH | `/update-account` | Update full name / email |
| PATCH | `/avatar` | Update avatar |
| PATCH | `/cover-image` | Update cover image |
| GET | `/c/:username` | Channel profile with subscriber counts |
| GET | `/history` | Watch history |

### Videos: `/videos`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List videos |
| POST | `/` | Upload video (multipart: `videoFile`, `thumbnail`) |
| GET | `/:videoId` | Get a video |
| PATCH | `/:videoId` | Edit title, description, thumbnail |
| DELETE | `/:videoId` | Delete a video |
| PATCH | `/toggle/publish/:videoId` | Publish / unpublish |

### Comments: `/comments`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/:videoId` | Comments on a video |
| POST | `/:videoId` | Add a comment |
| PATCH | `/c/:commentId` | Edit a comment |
| DELETE | `/c/:commentId` | Delete a comment |

### Likes: `/likes`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/toggle/v/:videoId` | Like / unlike a video |
| POST | `/toggle/c/:commentId` | Like / unlike a comment |
| POST | `/toggle/t/:tweetId` | Like / unlike a tweet |
| GET | `/videos` | Videos the user has liked |

### Tweets: `/tweets`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Create a tweet |
| GET | `/user/:userId` | A user's tweets |
| PATCH | `/:tweetId` | Edit a tweet |
| DELETE | `/:tweetId` | Delete a tweet |

### Subscriptions: `/subscriptions`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/c/:channelId` | Subscribe / unsubscribe (toggle) |
| GET | `/c/:channelId` | Channels a user has subscribed to |
| GET | `/u/:channelId` | Subscribers of a channel |

### Playlists: `/playlist`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Create a playlist |
| GET | `/:playlistId` | Get a playlist with its videos |
| PATCH | `/:playlistId` | Edit a playlist |
| DELETE | `/:playlistId` | Delete a playlist |
| PATCH | `/add/:videoId/:playlistId` | Add a video |
| PATCH | `/remove/:videoId/:playlistId` | Remove a video |
| GET | `/user/:userId` | A user's playlists |

### Dashboard: `/dashboard`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats` | Channel statistics |
| GET | `/videos` | The creator's videos |

---

## Validation and Error Handling

- Required fields are checked in every controller; missing or invalid input returns `400`.
- Invalid MongoDB ids are rejected with `400` before any query runs.
- Missing records return `404`; duplicate users return `409`; bad credentials or tokens return `401`.
- Async handlers are wrapped in `asyncHandler`, and all errors flow through one error-handling middleware so the client always gets a JSON `{ success: false, message }` response.
- **[Confirm and edit this list so it matches what you actually implemented: ownership checks on video/playlist routes, file type and size limits, password rules, etc.]**

---

## Testing

**[Fill this in with what you really did. Example structure below.]**

- Manual API testing with Postman / Thunder Client: register, login, token refresh, upload, CRUD for each resource, and error cases (invalid ids, missing fields, no token, wrong owner).
- Frontend workflows tested in the browser: register → login → upload → watch → like → comment → subscribe → playlist → logout.
- Database checked in MongoDB Compass / Atlas after write operations.
- Automated tests: **[list them, or say none]**.

---

## Screenshots / Demo

**[Add screenshots (Home, Video page, Upload, Dashboard, Playlists) and a link to a short demo video.]**

---

## Known Limitations

**[Keep only what is still true after your fixes, and add anything else you know of.]**

- Video files are uploaded through the server to Cloudinary, so very large videos can be slow.
- No automated test suite yet **[edit if you added one]**.
- No pagination or search on the video list **[edit if you added it]**.
- No rate limiting on authentication routes.
- Video duration is taken from Cloudinary's response; no server-side transcoding.
- Channel search on the frontend is by exact username only.

---

## AI Development Experience: Code0

I used the **Code0 VS Code extension** throughout this project: to understand the codebase, add features, wire the backend to the frontend, and handle errors. Code0 gave me answers and code suggestions based on my repository, and I reviewed and tested everything before keeping it.

### How I worked with Code0
I asked for one feature or fix at a time, read the response and the proposed diff, changed what didn't fit my project, and then tested it myself. Smaller, specific requests gave much better results than broad ones.

> **Important:** the "Verified" and "Outcome" lines below must be your own real details. The evaluators will ask you about them.

### 1. Building features across the backend
- **What I asked Code0:** to help me implement features such as **[e.g. playlists, subscriptions, the dashboard stats, likes on comments and tweets]** with routes, controllers and Mongoose models.
- **How it helped:** it produced the route, controller and model structure following the project's existing pattern, which saved time on boilerplate and kept the code consistent.
- **What I verified myself:** **[e.g. called each endpoint in Postman, checked the documents created in MongoDB, read through the controller logic, fixed ___]**.
- **Outcome:** working endpoints for **[list them]**.

### 2. Error handling and exceptions
- **What I asked Code0:** to add proper error handling: a central error middleware, consistent `ApiError` responses, validation for missing fields and invalid ids.
- **How it helped:** it suggested the `asyncHandler` plus central error middleware approach and the status codes to use for each case.
- **What I verified myself:** **[e.g. sent bad ids, empty bodies, missing tokens; confirmed the frontend now shows the real error message instead of a crash; what bug you found and fixed]**.
- **Outcome:** every failure returns a clean JSON error, and the frontend displays it.

### 3. Connecting the React frontend to the API
- **What I asked Code0:** to help build pages and components that call the API, including the auth context and automatic token refresh in `services/api.js`.
- **How it helped:** **[describe what it generated]**.
- **What I verified myself:** **[e.g. let the access token expire to test the refresh; checked cookies in the browser dev tools; fixed ___]**.
- **Outcome:** a working login flow and pages for videos, comments, playlists and the dashboard.

### 4. Debugging and fixing bugs
- **What I asked Code0:** **[describe a real bug: what was broken, e.g. views not incrementing, history empty, a 500 on missing avatar, an authorization gap]**.
- **How it helped:** it located the cause in the code and proposed a fix.
- **What I verified myself:** **[how you reproduced it before and confirmed it after]**.
- **Outcome:** **[what changed]**.

### 5. (Optional) Refactoring, security review or tests
- **What I asked Code0:** **[e.g. review ownership checks, tidy repeated code, write API tests]**.
- **How it helped / What I verified / Outcome:** **[fill in]**.

### Reflection
Code0 was most useful for repetitive structure and for locating problems quickly. It was not always right on the first try, so I read each change, ran it, and corrected it when needed. I can explain how every part of the app works, from the request flow to the data models.

---

## Author

**Dattatri Metre**: [GitHub](https://github.com/dattatri54)