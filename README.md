# Clean Feed

Clean Feed is a Next.js application for aggregating news from various RSS feeds. This repository is open-sourced so that anyone can run the project locally or customize it.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application Locally](#running-the-application-locally)
- [Additional Notes](#additional-notes)

## Prerequisites

- **Node.js** (v14 or later recommended)
- **npm** (or yarn)
- A local database instance (we recommend PostgreSQL for development)  
  > Alternatively, you can use SQLite if you update the Prisma configuration accordingly.

## Installation

1. **Clone the Repository**

   ```bash
   git clone https://github.com/willhargrave/news-display.git
   cd news-display
2. **Install Dependencies**
   npm install

## Configuration

1. **Environmental Variables**
   cp e.env.example .env
2. **Edit .env**
   Update the following variables in your .env file:
   DATABASE_URL="dev:db"

## Database Setup

1. **Run Database Migrations**
   -If you haven't created your initial migration yet, run:
   npx prisma migrate dev --name init
2. **Generate Prisma Client**
   - After running migrations, generate the prisma client:
   npx prisma generate


## Running the Application Locally
- Start the devleopment server with:
   npm run dev
   Open your browser and navaigate to http://localhost:3000 to view the application.
