*** Products API

Simple REST API for managing products built with Node.js, Express, MongoDB.
The project is dockerized and includes validation, role-based access, caching, and basic statistics.



** Tech Stack

- Node.js
- Express
- MongoDB (Mongoose)
- Redis
- Joi (validation)
- Docker & Docker Compose


** Products API 

Simple REST API to manage products using Node.js, Express and MongoDB. Includes validation, role-based access control, Redis caching, and product statistics.

**Tech Stack:  Node.js, Express, MongoDB (Mongoose), Redis, Joi, Docker


** run with  (Docker)
1>> install Docker Desktop .
2>> open cmd and run:   docker-compose up --build


The API will be available at `http://localhost:3000` (or `PORT` from .env).

**run Local without Docker
1>>> Install dependencies:    npm install
2>>> Start the server>>>>  nodemon

**testing i used (jest)

`Honestly, the Jest docs helped, and AI helped me with writing the tests`

**Run tests 
 cmd>>>>>>>>   npm test




Environment variables
 create `.env` in the project root and use the following variables >>

PORT=3000
MONGO_URI=your_mongo_uri
REDIS_URL=your_redis_uri
NODE_ENV=development
```

Notes:
- Redis is stubbed during tests to avoid external dependency.

API Endpoints ( `/api/v1/products`)
- POST `/` — Create product (admin only)
- GET `/` — List products (users see `public` only)
- GET `/stats` — Products statistics (admin only)
- GET `/:id` — Get product by id (private products visible to admin only)
- PUT `/:id` — Update product (admin only)
- DELETE `/:id` — Delete product (admin only)

Authentication & Roles
- Authentication via the `X-User-Role` request header with values `admin` or `user`.


***Postman API documentaion
- Postman collection: https://documenter.getpostman.com/view/25327612/2sB3dWqmD2



