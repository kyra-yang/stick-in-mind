
# syntax=docker/dockerfile:1

ARG NODE_VERSION=22.12.0

################################################################################
# Stage 1: Base environment.
FROM node:${NODE_VERSION}-alpine AS base

WORKDIR /usr/src/app

################################################################################
# Stage 2: Install production dependencies.
FROM base AS deps

RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=package-lock.json,target=package-lock.json \
    --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev

################################################################################
# Stage 3: Build the React application.
FROM deps AS build

RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=package-lock.json,target=package-lock.json \
    --mount=type=cache,target=/root/.npm \
    npm ci

COPY . .

RUN npm run build

################################################################################
# Stage 4: Serve the compiled application using Nginx.
FROM nginx:alpine AS final

# Copy the compiled React application.
COPY --from=build /usr/src/app/dist /usr/share/nginx/html

# Configure static file serving and backend API forwarding.
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 5173

CMD ["nginx", "-g", "daemon off;"]
