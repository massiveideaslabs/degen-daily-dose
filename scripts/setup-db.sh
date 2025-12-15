#!/bin/bash

# Database setup script for Degen's Daily Dose
# Usage: ./scripts/setup-db.sh

if [ -z "$DATABASE_URL" ]; then
    echo "Error: DATABASE_URL environment variable is not set"
    echo "Please set it before running this script:"
    echo "  export DATABASE_URL=postgresql://user:password@host:port/database"
    exit 1
fi

echo "Setting up database schema..."
psql "$DATABASE_URL" -f lib/db/schema.sql

if [ $? -eq 0 ]; then
    echo "✅ Database schema created successfully!"
else
    echo "❌ Failed to create database schema"
    exit 1
fi

