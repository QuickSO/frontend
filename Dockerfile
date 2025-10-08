# Dockerfile for React Frontend

# Use the official Node.js 16 image as the base image
FROM node:16.17.0

# Set the working directory
WORKDIR /usr/src/app

# Copy package.json and yarn.lock
COPY package.json yarn.lock ./

# Install dependencies
RUN yarn install

# Copy the rest of the application code
COPY . .

# Expose the port the app runs on
EXPOSE 3003

# Start the application
CMD ["yarn", "start"]