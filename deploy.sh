#!/bin/bash

# Exit immediately if a command exits with a non-zero status.
set -e

echo "Starting deployment..."

# Install dependencies
echo "Installing dependencies..."
npm install

# Build the Next.js application
echo "Building the application..."
npm run build

# Prisma
echo "Running Prisma migrations..."
npx prisma migrate deploy

echo "Deployment complete!"
echo "You can now start the application with 'npm start'"
