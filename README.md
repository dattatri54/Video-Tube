# VideoTube

A full-stack video sharing platform (YouTube-style) built with the **MERN stack**. Users can register, upload videos, watch and like them, comment, subscribe to channels, build playlists, post short text updates ("tweets"), and track channel performance from a dashboard.

> **Problem it solves:** gives creators one place to publish video content and build an audience, and gives viewers a simple way to discover, react to, and organise videos.

---

## Features

**Accounts and authentication**
- Register with avatar and optional cover image (uploaded to Cloudinary)
- Login / logout with JWT access and refresh tokens in httpOnly cookies
- Automatic token refresh on the frontend when the access token expires
- Update profile details, avatar, cover image; change password
- Public channel pages (subscriber count, subscribed-to count, subscription status)
- Watch history

**Videos**
- Upload a video and thumbnail
- View, edit (title, description, thumbnail), delete
- Publish / unpublish toggle
- View counter

**Social**
- Comments on videos (add, edit, delete)
- Likes on videos, comments and tweets (toggle)
- Subscribe / unsubscribe, list subscribers and subscriptions
- Tweets: short text posts (create, edit, delete)

**Organisation**
- Playlists: create, edit, delete, add and remove videos

**Creator dashboard**
- Channel stats (videos, views, subscribers, likes) and the creator's video list

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express 4 |
| Frontend | React 19, Vite, React Router, Tailwind CSS |
| Auth | JWT (access + refresh), bcrypt, cookie-parser |
| File storage | Multer (temporary upload) + Cloudinary |
| Dev tooling | Nodemon, Prettier, ESLint, **Code0 (VS Code extension)** |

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

**Request flow:** a React page calls `api()` in `services/api.js` → the request hits an Express route → `verifyJWT` checks the access token → the controller validates input and uses Mongoose models → the controller returns an `ApiResponse`, or throws an `ApiError` that the central error middleware turns into a JSON error.

**Project structure**

```
.
├── BackendStartReal/
│   ├── src/
│   │   ├── controllers/    # request handling and business logic
│   │   ├── routes/         # URL to controller mapping
│   │   ├── models/         # User, Video, Comment, Like, Playlist, Subscription, Tweet
│   │   ├── middlewares/    # auth, multer
│   │   ├── utils/          # ApiError, ApiResponse, asyncHandler, cloudinary
│   │   ├── db/             # MongoDB connection
│   │   ├── app.js          # Express app and route registration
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

**Data model:** `Video`, `Comment`, `Tweet` and `Playlist` reference their `owner` (a `User`). `Like` references a video, comment or tweet plus the user who liked it. `Subscription` links a `subscriber` to a `channel` (both users). `User.watchHistory` holds video ids.

---

## Setup and Installation

### Prerequisites
- Node.js 18+ and npm
- A MongoDB database (local or free MongoDB Atlas cluster)
- A free [Cloudinary](https://cloudinary.com) account

### 1. Clone
```bash
git clone https://github.com/dattatri54/Video-Tube.git
cd Video-Tube
```

### 2. Backend
```bash
cd BackendStartReal
npm install
cp .env.sample .env      # fill in your own values
```

`BackendStartReal/.env`:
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

`BackendStartReal/public/temp` must exist (kept in git with a `.gitkeep`); Multer saves uploads there before sending them to Cloudinary. Never commit your real `.env`; it is listed in `.gitignore`.

### 3. Frontend
```bash
cd ../YoutubeFrontend
npm install
```
The frontend calls the API at `http://localhost:8000/api/v1` (set in `src/services/api.js`). Change it there if your backend runs on a different address.

---

## Running the Application

Open two terminals:

```bash
# Terminal 1: backend  -> http://localhost:8000
cd BackendStartReal
npm run dev

# Terminal 2: frontend -> http://localhost:5173
cd YoutubeFrontend
npm run dev
```

Open http://localhost:5173, register an account (an avatar is required) and start using the app. Health check: `http://localhost:8000/api/v1/healthcheck`.

---

## API Overview

Base URL: `http://localhost:8000/api/v1`. Every route except register, login, refresh-token and healthcheck needs a valid access token (httpOnly cookie, or `Authorization: Bearer <token>`).

Responses use one shape: `{ statusCode, data, message, success }`. Errors return `{ success: false, message }` as JSON.

### Users: `/users`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register (multipart: `avatar`, optional `coverImage`) |
| POST | `/login` | Log in with username or email |
| POST | `/logout` | Log out and clear cookies |
| POST | `/refresh-token` | Issue a new access token |
| POST | `/change-password` | Change password |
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
| GET | `/:videoId` | Get a video (increments views, adds to watch history) |
| PATCH | `/:videoId` | Edit video (owner only) |
| DELETE | `/:videoId` | Delete video (owner only) |
| PATCH | `/toggle/publish/:videoId` | Publish / unpublish (owner only) |

### Comments: `/comments`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/:videoId` | Comments on a video |
| POST | `/:videoId` | Add a comment |
| PATCH | `/c/:commentId` | Edit a comment (owner only) |
| DELETE | `/c/:commentId` | Delete a comment (owner only) |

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
| PATCH | `/:tweetId` | Edit a tweet (owner only) |
| DELETE | `/:tweetId` | Delete a tweet (owner only) |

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
| PATCH | `/:playlistId` | Edit a playlist (owner only) |
| DELETE | `/:playlistId` | Delete a playlist (owner only) |
| PATCH | `/add/:videoId/:playlistId` | Add a video (owner only) |
| PATCH | `/remove/:videoId/:playlistId` | Remove a video (owner only) |
| GET | `/user/:userId` | A user's playlists |

### Dashboard: `/dashboard`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats` | Channel statistics |
| GET | `/videos` | The creator's videos |

---

## Validation and Error Handling

- Required fields are checked in the controllers; missing or invalid input returns `400`.
- Invalid MongoDB ids are rejected with `400` before any query runs.
- Missing records return `404`; duplicate users return `409`; bad credentials or tokens return `401`; acting on someone else's resource returns `403`.
- Async handlers are wrapped in `asyncHandler`, and every error goes through one central error-handling middleware, so the client always receives a JSON error and never a stack trace.
- Ownership checks protect video, playlist, comment and tweet edit and delete actions.
- Secrets live only in `.env`, which is git-ignored; `.env.sample` documents every variable.

---

## Testing

**Manual API testing (Postman / Thunder Client)**
- Auth: register, login, logout, token refresh, change password.
- CRUD for videos, comments, tweets and playlists, plus likes and subscriptions.
- Error cases: invalid ids, missing fields, no token, expired token, editing or deleting another user's resource (expects `403`).

**Browser testing of the main workflow**
- Register → login → upload → watch (views increase, video appears in History) → like → comment → subscribe → create playlist → dashboard → logout.

**Database checks**
- Documents inspected in MongoDB Compass / Atlas after each write operation (users, videos, likes, subscriptions, playlists).

---

## Development Approach

I used Code0 from the very start of this project, not added later. I began by preparing a plan file with Code0: the features, the data models, the API routes and the order to build them in. Then I worked through the plan one feature at a time (auth, videos, comments, likes, subscriptions, playlists, dashboard, frontend), and after the features were in place I reviewed the codebase with Code0 to fix bugs and harden it:

- Central error-handling middleware, so errors return JSON
- Ownership checks on video and playlist routes
- View counter and watch history
- Input validation and upload handling
- Removal of committed secrets and `node_modules`, with a root `.gitignore` and rotated credentials

---

## AI Development Experience: Code0

I used the **Code0 VS Code extension** (by Frigga) from the beginning of this project: first to plan the work, then to add features, connect the frontend to the backend, and handle errors and exceptions. I asked for one feature or fix at a time, read each response and diff, adjusted what did not fit, and tested it myself before keeping it. Specific requests gave much better results than broad ones.

### 0. Planning the project
- **What I asked Code0:** to help me prepare a plan file before writing any code: features, data models, API routes and the build order.
- **How it helped:** it turned my idea into a structured plan with phases and tasks, so I could build feature by feature instead of jumping around.
- **What I verified myself:** I reviewed the plan and changed what did not fit, such as the models and the order of features, before approving it.
- **Outcome:** a plan I followed to add each feature in order.

### 1. Building features across the backend
- **What I asked Code0:** to help implement playlists, subscriptions, likes on videos, comments and tweets, and the dashboard stats, with routes, controllers and Mongoose models.
- **How it helped:** it produced route, controller and model structure that followed the existing pattern, saving boilerplate and keeping the code consistent across resources.
- **What I verified myself:** I called each endpoint in Postman, checked the created documents in MongoDB, and read through every controller to understand the logic, including how aggregation pipelines build the channel stats and subscriber counts.
- **Outcome:** working endpoints for playlists, subscriptions, likes, tweets, comments and dashboard stats, all following one route → controller → model pattern.

### 2. Error handling and exceptions
- **What I asked Code0:** to add proper error handling: a central error middleware, consistent `ApiError` responses, and validation for missing fields and invalid ids.
- **How it helped:** it suggested wrapping handlers in `asyncHandler` and adding one error middleware that converts `ApiError` into a JSON response with the right status code. Before this, thrown errors reached Express's default handler, which returns an HTML page.
- **What I verified myself:** I sent bad ids, empty bodies and requests without tokens, and confirmed each returns JSON with the correct status code. I also checked that the frontend now shows the server's message (for example "Invalid credentials") instead of failing while parsing the response.
- **Outcome:** every failure returns a clean JSON error, no stack traces reach the client, and the frontend displays the message.

### 3. Authorization and security fixes
- **What I asked Code0:** to review the controllers for authorization gaps. Video and playlist edit and delete actions did not check that the caller owns the resource, while comments and tweets already did.
- **How it helped:** it found the gap and showed that the same owner check used for comments and tweets could be applied to videos and playlists.
- **What I verified myself:** I logged in as a second user and tried to edit, delete and unpublish the first user's video and playlist, and confirmed they are rejected with `403` while the owner can still do them.
- **Outcome:** only owners can modify their own videos and playlists. I also moved secrets out of git, added a root `.gitignore`, and rotated the credentials.

### 4. Debugging and fixing bugs
- **What I asked Code0:** to find why the view count never increased and why the History page was always empty.
- **How it helped:** it traced both to the video controller: nothing incremented `views` and nothing added the video to the user's `watchHistory`. It proposed updating both when a video is fetched.
- **What I verified myself:** I opened a video several times and checked in MongoDB that `views` increased and the video id appeared in the user's `watchHistory`, and confirmed it shows on the History page without duplicates.
- **Outcome:** views and watch history now work end to end.

### 5. Connecting the React frontend to the API
- **What I asked Code0:** to help build pages that call the API, including the auth context and automatic token refresh in `services/api.js`.
- **How it helped:** it generated the fetch wrapper that retries once after refreshing an expired access token, and the pages and components that use it.
- **What I verified myself:** I shortened the access token expiry, let it expire, and confirmed the next request refreshed it automatically. I also inspected the httpOnly cookies in browser dev tools.
- **Outcome:** a working login flow and pages for videos, comments, playlists, subscriptions and the dashboard.

### 6. Input validation and upload handling
- **What I asked Code0:** to review registration and upload for weak validation: registering without an avatar crashed with a `500`, there were no email or password rules, and Multer accepted any file type and size.
- **How it helped:** it pointed out each gap and suggested returning `400` with a clear message when the avatar is missing, validating email format and password length, and limiting upload file types and sizes in the Multer config.
- **What I verified myself:** I registered without an avatar, with a bad email and with a short password, and uploaded a wrong file type, and checked that each returns a `400` JSON error instead of crashing.
- **Outcome:** invalid input is rejected early with a clear message before anything reaches the database or Cloudinary.

### 7. Cleanup and refactoring
- **What I asked Code0:** to clean up leftover debug code (such as a `console.log(email)` in login), tidy repeated logic in controllers, and check that nothing sensitive is committed.
- **How it helped:** it listed the leftovers and flagged that `.env` and `node_modules` were tracked in git.
- **What I verified myself:** I ran `git ls-files` to confirm `.env` and `node_modules` are no longer tracked, rotated the exposed credentials, and re-ran the app from a fresh clone to confirm the setup steps work.
- **Outcome:** a clean repository with a root `.gitignore`, no secrets in the current code, and setup steps that work on a fresh clone.

---

## Features Built with Code0

| Feature | How Code0 was used | What I checked myself |
|---------|--------------------|-----------------------|
| Auth (register, login, refresh, logout) | Generated the controllers, JWT helpers and `verifyJWT` middleware; explained the access and refresh token flow | Cookies in dev tools, expired-token refresh, wrong-password and missing-token cases |
| Video upload and management | Scaffolded the Multer + Cloudinary upload and the video CRUD routes | Uploaded real files, checked Cloudinary URLs and database records, tested edit and delete |
| Comments, likes and tweets | Built the toggle-like logic and comment/tweet CRUD following one pattern | Liked and unliked repeatedly (no duplicates), tested owner-only edit and delete |
| Subscriptions and channel pages | Wrote the aggregation pipeline for subscriber counts and subscription status | Compared counts with the documents in MongoDB |
| Playlists | Generated create, edit, delete, add and remove video routes | Tested adding the same video twice and removing a video that is not in the playlist |
| Creator dashboard | Built the stats aggregation (videos, views, subscribers, likes) | Cross-checked totals against the database |
| React pages and API client | Generated pages, the auth context and the `api.js` wrapper with token refresh | Clicked through every page and flow in the browser |

---

### Reflection
Code0 was most useful for repetitive structure and for locating problems quickly. It was not always right the first time, so I read every change, ran it, and corrected it when needed. I can explain how each part of the app works, from the request flow to the data models.

---

## Author

**Dattatri Metre**: [GitHub](https://github.com/dattatri54)